"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  GameState,
  MatchSettings,
  Multiplier,
} from "@/types/game";
import { STORAGE_KEYS } from "@/lib/storage";
import {
  createGame,
  endVisit as endVisitLogic,
  recordThrow,
  undo as undoLogic,
} from "@/lib/game-logic";

// ---------- Settings store ----------

interface SettingsState extends MatchSettings {
  setSettings: (s: Partial<MatchSettings>) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      start: 501,
      finish: "double",
      setsTarget: 1,
      legsPerSet: 1,
      setSettings: (s) => set((prev) => ({ ...prev, ...s })),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        start: s.start,
        finish: s.finish,
        setsTarget: s.setsTarget,
        legsPerSet: s.legsPerSet,
      }),
    }
  )
);

// ---------- Roster store ----------

interface RosterState {
  names: string[];
  selected: (string | null)[]; // length 2 — player slots
  addName: (n: string) => void;
  removeName: (n: string) => void;
  setSlot: (idx: 0 | 1, name: string | null) => void;
  toggleSelected: (n: string) => void;
  clearSelected: () => void;
}

export const useRoster = create<RosterState>()(
  persist(
    (set, get) => ({
      names: [],
      selected: [null, null],
      addName: (n) => {
        const trimmed = n.trim();
        if (!trimmed) return;
        const existing = get().names;
        if (existing.includes(trimmed)) return;
        set({ names: [...existing, trimmed] });
      },
      removeName: (n) => {
        set((s) => ({
          names: s.names.filter((x) => x !== n),
          selected: s.selected.map((x) => (x === n ? null : x)) as (string | null)[],
        }));
      },
      setSlot: (idx, name) => {
        set((s) => {
          const next = [...s.selected];
          next[idx] = name;
          return { selected: next as (string | null)[] };
        });
      },
      toggleSelected: (n) => {
        set((s) => {
          const i = s.selected.indexOf(n);
          if (i >= 0) {
            const next = [...s.selected];
            next[i] = null;
            return { selected: next as (string | null)[] };
          }
          // place into first empty slot
          const empty = s.selected.indexOf(null);
          if (empty < 0) return s;
          const next = [...s.selected];
          next[empty] = n;
          return { selected: next as (string | null)[] };
        });
      },
      clearSelected: () => set({ selected: [null, null] }),
    }),
    {
      name: STORAGE_KEYS.savedNames,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ names: s.names, selected: s.selected }),
    }
  )
);

// ---------- Game store ----------

interface GameStore {
  game: GameState | null;
  init: (names: string[], settings: MatchSettings, starterIdx?: number) => void;
  reset: () => void;
  pressDigit: (n: number) => void;
  pressBull: () => void;
  pressBullseye: () => void;
  pressMiss: () => void;
  toggleMult: (m: Multiplier) => void;
  endVisit: () => void;
  undo: () => void;
  rematch: () => void;
  clearBust: () => void;
}

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      game: null,

      init: (names, settings, starterIdx = 0) => {
        set({ game: createGame(names, settings, starterIdx) });
      },

      reset: () => set({ game: null }),

      pressDigit: (n) => {
        const g = get().game;
        if (!g || g.winnerIdx !== null) return;
        const mult = g.pendingMult;
        const r = recordThrow(g, n, mult);
        set({ game: r.state });
      },

      pressBull: () => {
        const g = get().game;
        if (!g || g.winnerIdx !== null) return;
        // Bull cannot combine with multiplier
        const r = recordThrow({ ...g, pendingMult: 1 }, 25, 1);
        set({ game: r.state });
      },

      pressBullseye: () => {
        const g = get().game;
        if (!g || g.winnerIdx !== null) return;
        const r = recordThrow({ ...g, pendingMult: 1 }, 25, 2);
        set({ game: r.state });
      },

      pressMiss: () => {
        const g = get().game;
        if (!g || g.winnerIdx !== null) return;
        const r = recordThrow({ ...g, pendingMult: 1 }, 0, 1, true);
        set({ game: r.state });
      },

      toggleMult: (m) => {
        const g = get().game;
        if (!g || g.winnerIdx !== null) return;
        set({ game: { ...g, pendingMult: g.pendingMult === m ? 1 : m } });
      },

      endVisit: () => {
        const g = get().game;
        if (!g || g.winnerIdx !== null) return;
        const r = endVisitLogic(g);
        set({ game: r.state });
      },

      undo: () => {
        const g = get().game;
        if (!g) return;
        set({ game: undoLogic(g) });
      },

      rematch: () => {
        const g = get().game;
        if (!g) return;
        set({
          game: createGame(
            g.players.map((p) => p.name),
            g.settings,
            (g.setStarterIdx + 1) % g.players.length
          ),
        });
      },

      clearBust: () => {
        const g = get().game;
        if (!g) return;
        set({ game: { ...g, bustAt: null } });
      },
    }),
    {
      name: STORAGE_KEYS.activeGame,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ game: s.game }),
    }
  )
);
