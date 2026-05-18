export type FinishMode = "straight" | "double" | "master";

export type StartScore = 301 | 501 | 701;

export type Multiplier = 1 | 2 | 3;

export interface Throw {
  /** Base value (1-20, 25 for bull) */
  base: number;
  /** Multiplier (1, 2, 3). Bullseye is encoded as base=25, mult=2 (=50). */
  mult: Multiplier;
  /** Resulting points = base * mult */
  points: number;
  /** Marker for "miss" / 0 dart */
  miss?: boolean;
}

export interface Visit {
  /** Throws of one visit (max 3) */
  throws: Throw[];
  /** Whether the visit ended in a bust */
  bust: boolean;
  /** Whether visit was finished (3 darts thrown OR ended via Aufnahme beenden) */
  finished: boolean;
}

export interface PlayerState {
  id: string;
  name: string;
  /** Current score in the running leg */
  score: number;
  /** All visits in the current leg */
  visits: Visit[];
  /** Sets won */
  sets: number;
  /** Legs won in current set */
  legs: number;
  /** Average score per visit (running leg) */
  // computed
}

export interface MatchSettings {
  start: StartScore;
  finish: FinishMode;
  setsTarget: number;
  legsPerSet: number;
}

export interface GameState {
  settings: MatchSettings;
  players: PlayerState[];
  /** Index of player at the oche */
  activeIdx: number;
  /** Index of player who started the current leg */
  legStarterIdx: number;
  /** Index of player who started the current set */
  setStarterIdx: number;
  /** Pending multiplier for the next dart (×2 / ×3) */
  pendingMult: Multiplier;
  /** Active visit (mutable working state) */
  currentVisit: Visit;
  /** Win marker */
  winnerIdx: number | null;
  /** Bust flash trigger (epoch ms) */
  bustAt: number | null;
  /** Stats: highest finish, 180 count per player (across legs in match) */
  stats: PlayerStats[];
}

export interface PlayerStats {
  highestFinish: number;
  oneEighties: number;
  totalScored: number;
  totalDarts: number;
}

export interface SavedRoster {
  names: string[];
}
