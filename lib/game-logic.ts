import type {
  GameState,
  MatchSettings,
  Multiplier,
  PlayerState,
  PlayerStats,
  Throw,
  Visit,
} from "@/types/game";
import { canFinishOn } from "@/lib/checkouts";

export function emptyVisit(): Visit {
  return { throws: [], bust: false, finished: false };
}

export function newPlayer(id: string, name: string, start: number): PlayerState {
  return {
    id,
    name,
    score: start,
    visits: [],
    sets: 0,
    legs: 0,
  };
}

export function emptyStats(): PlayerStats {
  return {
    highestFinish: 0,
    oneEighties: 0,
    totalScored: 0,
    totalDarts: 0,
  };
}

export function createGame(
  names: string[],
  settings: MatchSettings,
  starterIdx: number = 0
): GameState {
  const players = names.map((n, i) => newPlayer(`p${i}`, n, settings.start));
  return {
    settings,
    players,
    activeIdx: starterIdx,
    legStarterIdx: starterIdx,
    setStarterIdx: starterIdx,
    pendingMult: 1,
    currentVisit: emptyVisit(),
    winnerIdx: null,
    bustAt: null,
    stats: players.map(() => emptyStats()),
  };
}

interface RecordResult {
  state: GameState;
  legWon: boolean;
  setWon: boolean;
  matchWon: boolean;
  bust: boolean;
}

/** Visit total points so far */
function visitPoints(visit: Visit): number {
  return visit.throws.reduce((sum, t) => sum + t.points, 0);
}

/** Sum of *all* visits in the leg (for averages) */
function legPoints(player: PlayerState, current: Visit): number {
  const fromVisits = player.visits.reduce(
    (s, v) => s + (v.bust ? 0 : visitPoints(v)),
    0
  );
  return fromVisits + visitPoints(current);
}

/** Returns true if the score is unreachable / would bust */
export function checkBust(
  remaining: number,
  lastThrow: Throw,
  finishMode: GameState["settings"]["finish"]
): boolean {
  if (remaining < 0) return true;
  if (remaining === 1 && finishMode !== "straight") return true;
  if (remaining === 0) {
    if (finishMode === "straight") return false;
    return !canFinishOn(lastThrow.base, lastThrow.mult, finishMode);
  }
  return false;
}

export function recordThrow(
  state: GameState,
  base: number,
  mult: Multiplier,
  miss = false
): RecordResult {
  if (state.winnerIdx !== null) {
    return { state, legWon: false, setWon: false, matchWon: false, bust: false };
  }

  const player = state.players[state.activeIdx];
  const points = miss ? 0 : base * mult;
  const t: Throw = { base: miss ? 0 : base, mult: miss ? 1 : mult, points, miss };

  const visit: Visit = {
    ...state.currentVisit,
    throws: [...state.currentVisit.throws, t],
  };

  const newScore = player.score - points;
  const bust = checkBust(newScore, t, state.settings.finish);

  if (bust) {
    return finishVisit({ ...state, currentVisit: { ...visit, bust: true } }, true);
  }

  const updatedPlayer = { ...player, score: newScore };
  const players = state.players.map((p, i) => (i === state.activeIdx ? updatedPlayer : p));

  // Check leg win
  if (newScore === 0) {
    const visitClosed: Visit = { ...visit, finished: true };
    const finishedPlayer = {
      ...updatedPlayer,
      visits: [...updatedPlayer.visits, visitClosed],
    };
    const playersAfter = players.map((p, i) =>
      i === state.activeIdx ? finishedPlayer : p
    );

    // stats: highest finish + 180 detection
    const visitTotal = visitPoints(visitClosed);
    const stats = state.stats.map((s, i) => {
      if (i !== state.activeIdx) return s;
      return {
        ...s,
        highestFinish: Math.max(s.highestFinish, visitTotal),
        oneEighties: s.oneEighties + (visitTotal === 180 ? 1 : 0),
        totalScored: s.totalScored + visitTotal,
        totalDarts: s.totalDarts + visitClosed.throws.length,
      };
    });

    return resolveLegWin({
      ...state,
      players: playersAfter,
      currentVisit: emptyVisit(),
      pendingMult: 1,
      stats,
    });
  }

  // Auto-end after 3 darts
  if (visit.throws.length >= 3) {
    return finishVisit(
      { ...state, players, currentVisit: { ...visit, finished: true } },
      false
    );
  }

  return {
    state: { ...state, players, currentVisit: visit, pendingMult: 1 },
    legWon: false,
    setWon: false,
    matchWon: false,
    bust: false,
  };
}

function finishVisit(state: GameState, bust: boolean): RecordResult {
  const player = state.players[state.activeIdx];

  let scoredVisit = state.currentVisit;
  // Pad up to 3 darts with miss-throws (so visit always has 3 entries)
  while (scoredVisit.throws.length < 3) {
    scoredVisit = {
      ...scoredVisit,
      throws: [...scoredVisit.throws, { base: 0, mult: 1, points: 0, miss: true }],
    };
  }
  scoredVisit = { ...scoredVisit, finished: true, bust };

  const visitTotal = bust ? 0 : visitPoints(scoredVisit);

  // On bust, revert the score: throws BEFORE the bust dart already mutated player.score
  // in earlier recordThrow calls. The bust dart itself was never applied. So sum points of
  // all throws except the last one (the bust dart) and add them back.
  let restoredScore = player.score;
  if (bust && state.currentVisit.throws.length > 0) {
    const priorThrows = state.currentVisit.throws.slice(0, -1);
    const appliedPoints = priorThrows.reduce((s, t) => s + t.points, 0);
    restoredScore = player.score + appliedPoints;
  }

  const updatedPlayer: PlayerState = {
    ...player,
    visits: [...player.visits, scoredVisit],
    score: restoredScore,
  };

  const players = state.players.map((p, i) => (i === state.activeIdx ? updatedPlayer : p));

  const stats = state.stats.map((s, i) => {
    if (i !== state.activeIdx) return s;
    return {
      ...s,
      oneEighties: s.oneEighties + (!bust && visitTotal === 180 ? 1 : 0),
      totalScored: s.totalScored + visitTotal,
      totalDarts: s.totalDarts + scoredVisit.throws.length,
    };
  });

  const nextActive = (state.activeIdx + 1) % state.players.length;

  return {
    state: {
      ...state,
      players,
      stats,
      activeIdx: nextActive,
      currentVisit: emptyVisit(),
      pendingMult: 1,
      bustAt: bust ? Date.now() : state.bustAt,
    },
    legWon: false,
    setWon: false,
    matchWon: false,
    bust,
  };
}

/** Manually end the visit (Aufnahme beenden) — pad missing darts as misses */
export function endVisit(state: GameState): RecordResult {
  if (state.winnerIdx !== null) {
    return { state, legWon: false, setWon: false, matchWon: false, bust: false };
  }
  if (state.currentVisit.throws.length === 0) {
    // count as 3 misses
    const player = state.players[state.activeIdx];
    const visit: Visit = {
      throws: [
        { base: 0, mult: 1, points: 0, miss: true },
        { base: 0, mult: 1, points: 0, miss: true },
        { base: 0, mult: 1, points: 0, miss: true },
      ],
      bust: false,
      finished: true,
    };
    const updatedPlayer = { ...player, visits: [...player.visits, visit] };
    const players = state.players.map((p, i) =>
      i === state.activeIdx ? updatedPlayer : p
    );
    const stats = state.stats.map((s, i) =>
      i === state.activeIdx ? { ...s, totalDarts: s.totalDarts + 3 } : s
    );
    return {
      state: {
        ...state,
        players,
        stats,
        activeIdx: (state.activeIdx + 1) % state.players.length,
        currentVisit: emptyVisit(),
        pendingMult: 1,
      },
      legWon: false,
      setWon: false,
      matchWon: false,
      bust: false,
    };
  }
  return finishVisit(state, false);
}

function resolveLegWin(state: GameState): RecordResult {
  const winnerIdx = state.activeIdx;
  const winningPlayer = { ...state.players[winnerIdx] };
  winningPlayer.legs = winningPlayer.legs + 1;

  let players = state.players.map((p, i) => (i === winnerIdx ? winningPlayer : p));

  const setWon = winningPlayer.legs >= state.settings.legsPerSet;
  let matchWon = false;
  let nextLegStarter = (state.legStarterIdx + 1) % state.players.length;
  let nextSetStarter = state.setStarterIdx;

  if (setWon) {
    // increment set, reset legs
    players = players.map((p, i) =>
      i === winnerIdx ? { ...p, sets: p.sets + 1, legs: 0 } : { ...p, legs: 0 }
    );
    nextSetStarter = (state.setStarterIdx + 1) % state.players.length;
    nextLegStarter = nextSetStarter;
    if (players[winnerIdx].sets >= state.settings.setsTarget) {
      matchWon = true;
    }
  }

  // Reset scores for next leg
  if (!matchWon) {
    players = players.map((p) => ({
      ...p,
      score: state.settings.start,
      visits: [],
    }));
  }

  return {
    state: {
      ...state,
      players,
      activeIdx: matchWon ? state.activeIdx : nextLegStarter,
      legStarterIdx: nextLegStarter,
      setStarterIdx: nextSetStarter,
      currentVisit: emptyVisit(),
      pendingMult: 1,
      winnerIdx: matchWon ? winnerIdx : null,
    },
    legWon: true,
    setWon,
    matchWon,
    bust: false,
  };
}

/** Undo: remove the last action. Tries first the current visit, then revives the last completed visit. */
export function undo(state: GameState): GameState {
  if (state.winnerIdx !== null) return state;

  // Case 1: there's a throw in the current visit
  if (state.currentVisit.throws.length > 0) {
    const removed = state.currentVisit.throws[state.currentVisit.throws.length - 1];
    const player = state.players[state.activeIdx];
    const newScore = removed.miss ? player.score : player.score + removed.points;
    const updatedPlayer = { ...player, score: newScore };
    const players = state.players.map((p, i) =>
      i === state.activeIdx ? updatedPlayer : p
    );
    return {
      ...state,
      players,
      currentVisit: {
        ...state.currentVisit,
        throws: state.currentVisit.throws.slice(0, -1),
      },
      pendingMult: 1,
    };
  }

  // Case 2: revive last completed visit of the previous player
  const prevIdx = (state.activeIdx - 1 + state.players.length) % state.players.length;
  const prev = state.players[prevIdx];
  if (prev.visits.length === 0) return state;

  const lastVisit = prev.visits[prev.visits.length - 1];
  const lastVisitPoints = lastVisit.bust ? 0 : visitPoints(lastVisit);

  // Strip miss-pads at the tail
  let throws = [...lastVisit.throws];
  while (throws.length > 0 && throws[throws.length - 1].miss) {
    throws = throws.slice(0, -1);
  }

  // Restore score & reconstruct currentVisit
  let restoredScore: number;
  let revivedThrows: Throw[];
  if (lastVisit.bust) {
    // Bust visit: drop the bust dart, re-apply earlier throws to the score
    const beforeBust = throws.slice(0, -1);
    const appliedPoints = beforeBust.reduce((s, t) => s + t.points, 0);
    restoredScore = prev.score - appliedPoints;
    revivedThrows = beforeBust;
  } else {
    // Regular visit: add the visit total back to the score, keep all throws
    restoredScore = prev.score + lastVisitPoints;
    revivedThrows = throws;
  }

  const stats = state.stats.map((s, i) => {
    if (i !== prevIdx) return s;
    return {
      ...s,
      totalScored: Math.max(0, s.totalScored - lastVisitPoints),
      totalDarts: Math.max(0, s.totalDarts - lastVisit.throws.length),
      oneEighties:
        !lastVisit.bust && lastVisitPoints === 180
          ? Math.max(0, s.oneEighties - 1)
          : s.oneEighties,
    };
  });

  const restoredPlayer: PlayerState = {
    ...prev,
    visits: prev.visits.slice(0, -1),
    score: restoredScore,
  };
  const players = state.players.map((p, i) => (i === prevIdx ? restoredPlayer : p));

  return {
    ...state,
    players,
    stats,
    activeIdx: prevIdx,
    currentVisit: { throws: revivedThrows, bust: false, finished: false },
    pendingMult: 1,
  };
}

export function visitAverage(player: PlayerState, current: Visit): number {
  const totalVisits = player.visits.length + (current.throws.length > 0 ? 1 : 0);
  if (totalVisits === 0) return 0;
  const total = legPoints(player, current);
  return total / totalVisits;
}

export function visitsCount(state: GameState): number {
  // count of visits across both players in current leg
  return state.players.reduce((sum, p) => sum + p.visits.length, 0);
}

export function lastVisitTotal(player: PlayerState): number {
  if (player.visits.length === 0) return 0;
  const v = player.visits[player.visits.length - 1];
  if (v.bust) return 0;
  return visitPoints(v);
}
