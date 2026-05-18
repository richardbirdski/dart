"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useGame } from "@/lib/store";
import type { GameState } from "@/types/game";

interface WinnerDialogProps {
  state: GameState;
}

export function WinnerDialog({ state }: WinnerDialogProps) {
  const router = useRouter();
  const rematch = useGame((s) => s.rematch);
  const reset = useGame((s) => s.reset);

  if (state.winnerIdx === null) return null;
  const winner = state.players[state.winnerIdx];
  const stats = state.stats[state.winnerIdx];
  const avg = stats.totalDarts > 0 ? (stats.totalScored / (stats.totalDarts / 3)).toFixed(1) : "—";

  return (
    <Dialog open onOpenChange={() => {}}>
      <DialogContent hideClose className="max-w-lg text-center">
        <DialogTitle className="font-caveat text-4xl mb-2">
          🎯 {winner.name} gewinnt!
        </DialogTitle>
        <p className="font-kalam text-ink/70 mb-4">
          {state.settings.start} · {state.settings.finish === "double" ? "Double Out" : state.settings.finish === "master" ? "Master Out" : "Straight Out"}
        </p>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="note p-3" style={{ transform: "rotate(-0.4deg)" }}>
            <div className="font-kalam text-xs text-ink/60 uppercase">Avg</div>
            <div className="font-caveat text-2xl">{avg}</div>
          </div>
          <div className="note p-3" style={{ transform: "rotate(0.3deg)" }}>
            <div className="font-kalam text-xs text-ink/60 uppercase">Höchstes Finish</div>
            <div className="font-caveat text-2xl">{stats.highestFinish || "—"}</div>
          </div>
          <div className="note p-3" style={{ transform: "rotate(-0.2deg)" }}>
            <div className="font-kalam text-xs text-ink/60 uppercase">180er</div>
            <div className="font-caveat text-2xl">{stats.oneEighties}</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Button
            variant="primary"
            size="lg"
            className="flex-1 font-caveat text-2xl"
            rotate="-0.3deg"
            onClick={() => rematch()}
          >
            Revanche
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1 font-caveat text-2xl"
            rotate="0.3deg"
            onClick={() => {
              reset();
              router.push("/");
            }}
          >
            Einstellungen
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
