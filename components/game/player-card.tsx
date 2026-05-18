"use client";

import * as React from "react";
import { motion } from "framer-motion";
import type { GameState, Throw } from "@/types/game";
import { getCheckoutHint } from "@/lib/checkouts";
import { visitAverage } from "@/lib/game-logic";
import { cn } from "@/lib/utils";

interface PlayerCardProps {
  state: GameState;
  index: number;
  rotate?: string;
}

const formatThrow = (t: Throw | undefined): string => {
  if (!t) return "—";
  if (t.miss) return "0";
  if (t.base === 25 && t.mult === 2) return "Bull (50)";
  if (t.base === 25) return "25";
  if (t.mult === 3) return `T${t.base} (${t.points})`;
  if (t.mult === 2) return `D${t.base} (${t.points})`;
  return `${t.base}`;
};

export function PlayerCard({ state, index, rotate = "rotate(-0.3deg)" }: PlayerCardProps) {
  const player = state.players[index];
  const isActive = state.activeIdx === index && state.winnerIdx === null;
  const visit = isActive ? state.currentVisit : { throws: [] as Throw[], bust: false, finished: false };
  const avg = visitAverage(player, isActive ? state.currentVisit : { throws: [], bust: false, finished: false });

  const checkout = getCheckoutHint(
    player.score,
    state.settings.finish,
    Math.max(1, 3 - visit.throws.length)
  );

  const bustFlash = isActive && state.bustAt !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "note relative px-4 py-4 flex flex-col gap-3 transition",
        isActive ? "ring-2 ring-accent ring-offset-2 ring-offset-paper" : "opacity-90"
      )}
      style={{ transform: rotate }}
    >
      {bustFlash && (
        <div
          key={state.bustAt ?? 0}
          className="absolute inset-0 pointer-events-none rounded-[8px_11px_7px_10px] bust-flash"
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-caveat text-2xl truncate">{player.name}</div>
          {isActive && (
            <span className="inline-block font-caveat text-base text-accent mt-0.5">
              ▶ am Wurf
            </span>
          )}
        </div>
        <div className="text-right shrink-0">
          <div className="font-kalam text-xs text-ink/60 uppercase tracking-wide">Sets · Legs</div>
          <div className="font-caveat text-2xl leading-tight">
            {player.sets} · {player.legs}
          </div>
        </div>
      </div>

      <div className="text-center">
        <div className="font-gloria text-6xl sm:text-7xl text-accent leading-none">
          {player.score}
        </div>
        {checkout ? (
          <div className="font-kalam text-sm text-ink/70 mt-1">
            Finish: <span className="text-secondary font-bold">{checkout}</span>
          </div>
        ) : player.score <= 170 && state.settings.finish !== "straight" ? (
          <div className="font-kalam text-sm text-ink/40 mt-1 italic">
            kein einfacher Finish
          </div>
        ) : (
          <div className="font-kalam text-sm text-ink/30 mt-1">&nbsp;</div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex justify-between font-kalam text-base border-b border-dashed border-ink/30 py-1"
          >
            <span className="text-ink/60">Dart {i + 1}</span>
            <span className="font-bold">{formatThrow(visit.throws[i])}</span>
          </div>
        ))}
        <div className="flex justify-between font-kalam text-base py-1">
          <span className="text-ink/60">⌀ Avg</span>
          <span className="font-bold">{avg.toFixed(1)}</span>
        </div>
      </div>
    </motion.div>
  );
}
