"use client";

import * as React from "react";
import { Undo2, CornerDownLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/lib/haptics";
import type { GameState, Multiplier } from "@/types/game";

interface KeypadProps {
  state: GameState;
  onDigit: (n: number) => void;
  onBull: () => void;
  onBullseye: () => void;
  onMiss: () => void;
  onToggleMult: (m: Multiplier) => void;
  onEndVisit: () => void;
  onUndo: () => void;
}

export function Keypad({
  state,
  onDigit,
  onBull,
  onBullseye,
  onMiss,
  onToggleMult,
  onEndVisit,
  onUndo,
}: KeypadProps) {
  const pendingMult = state.pendingMult;
  const disabled = state.winnerIdx !== null;
  const multActive = pendingMult !== 1;
  const haptics = useHaptics();

  const tap = (fn: () => void) => () => {
    haptics.tap();
    fn();
  };
  const select = (fn: () => void) => () => {
    haptics.select();
    fn();
  };

  // Tiny rotation per cell so keypad has the hand-drawn vibe
  const wobble = (i: number) => {
    const r = ((i * 37) % 11) / 10 - 0.5; // [-0.5..0.5]
    return `${(r * 0.8).toFixed(2)}deg`;
  };

  return (
    <div className="flex flex-col gap-2">
      {/* 1-20 grid: 5 cols x 4 rows */}
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
          <Button
            key={n}
            variant="default"
            disabled={disabled}
            onClick={tap(() => onDigit(n))}
            rotate={wobble(n)}
            aria-label={`${n} (Multiplier ×${pendingMult})`}
            className={cn(
              "h-12 sm:h-14 text-xl sm:text-2xl font-caveat px-0",
              multActive && "bg-secondary/20"
            )}
          >
            {n}
          </Button>
        ))}
      </div>

      {/* Specials row */}
      <div className="grid grid-cols-5 gap-2">
        <Button
          variant="default"
          disabled={disabled || multActive}
          onClick={tap(onBull)}
          rotate="-0.4deg"
          className="h-12 sm:h-14 text-base sm:text-lg font-caveat"
          aria-label="Bull (25)"
        >
          Bull
        </Button>
        <Button
          variant="default"
          disabled={disabled || multActive}
          onClick={tap(onBullseye)}
          rotate="0.3deg"
          className="h-12 sm:h-14 text-base sm:text-lg font-caveat"
          aria-label="Bullseye (50)"
        >
          Bullseye
        </Button>
        <Button
          variant={pendingMult === 2 ? "secondary" : "default"}
          disabled={disabled}
          onClick={select(() => onToggleMult(2))}
          rotate="-0.2deg"
          className="h-12 sm:h-14 text-lg font-caveat"
          aria-label="Double (×2)"
        >
          ×2
        </Button>
        <Button
          variant={pendingMult === 3 ? "secondary" : "default"}
          disabled={disabled}
          onClick={select(() => onToggleMult(3))}
          rotate="0.5deg"
          className="h-12 sm:h-14 text-lg font-caveat"
          aria-label="Triple (×3)"
        >
          ×3
        </Button>
        <Button
          variant="outline"
          onClick={select(onUndo)}
          rotate="-0.3deg"
          className="h-12 sm:h-14 text-lg font-caveat"
          aria-label="Letzten Wurf rückgängig"
        >
          <Undo2 className="h-5 w-5" />
        </Button>
      </div>

      {/* Action row */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          disabled={disabled}
          onClick={tap(onMiss)}
          rotate="0.4deg"
          className="h-12 sm:h-14 text-lg font-caveat"
          aria-label="Daneben / 0 Punkte"
        >
          Miss (0)
        </Button>
        <Button
          variant="primary"
          disabled={disabled}
          onClick={() => {
            haptics.success();
            onEndVisit();
          }}
          rotate="-0.4deg"
          className="h-12 sm:h-14 text-lg font-caveat"
          aria-label="Aufnahme beenden"
        >
          <CornerDownLeft className="h-5 w-5 mr-1" />
          Aufnahme beenden
        </Button>
      </div>

      {multActive && (
        <p className="font-kalam text-sm text-secondary text-center mt-1">
          ×{pendingMult}-Modifier aktiv — wähle eine Zahl
        </p>
      )}
    </div>
  );
}
