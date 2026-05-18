"use client";

import type { GameState } from "@/types/game";
import { lastVisitTotal } from "@/lib/game-logic";

interface MetaBarProps {
  state: GameState;
}

export function MetaBar({ state }: MetaBarProps) {
  const active = state.players[state.activeIdx];
  const last = lastVisitTotal(active);
  const dartsThrown = state.currentVisit.throws.length;
  const visitTotal = state.currentVisit.throws.reduce((s, t) => s + t.points, 0);

  return (
    <div className="note skew-1 grid grid-cols-3 px-3 py-3 text-center">
      <div>
        <div className="font-kalam text-xs text-ink/60 uppercase">Letzter</div>
        <div className="font-caveat text-2xl">{last}</div>
      </div>
      <div>
        <div className="font-kalam text-xs text-ink/60 uppercase">Darts</div>
        <div className="font-caveat text-2xl">{dartsThrown}</div>
      </div>
      <div>
        <div className="font-kalam text-xs text-ink/60 uppercase">Aufnahme</div>
        <div className="font-caveat text-2xl">{visitTotal}</div>
      </div>
    </div>
  );
}
