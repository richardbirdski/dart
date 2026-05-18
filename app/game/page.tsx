"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGame } from "@/lib/store";
import { Keypad } from "@/components/game/keypad";
import { PlayerCard } from "@/components/game/player-card";
import { MetaBar } from "@/components/game/meta-bar";
import { WinnerDialog } from "@/components/game/winner-dialog";
import { useHaptics } from "@/lib/haptics";

export default function GamePage() {
  const router = useRouter();
  const game = useGame((s) => s.game);
  const pressDigit = useGame((s) => s.pressDigit);
  const pressBull = useGame((s) => s.pressBull);
  const pressBullseye = useGame((s) => s.pressBullseye);
  const pressMiss = useGame((s) => s.pressMiss);
  const toggleMult = useGame((s) => s.toggleMult);
  const endVisit = useGame((s) => s.endVisit);
  const undo = useGame((s) => s.undo);
  const reset = useGame((s) => s.reset);
  const clearBust = useGame((s) => s.clearBust);

  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);

  const haptics = useHaptics();

  // Bust → error pattern + auto-clear flash after 1.5s
  React.useEffect(() => {
    if (!game?.bustAt) return;
    haptics.error();
    const t = setTimeout(() => clearBust(), 1500);
    return () => clearTimeout(t);
  }, [game?.bustAt, clearBust, haptics]);

  // Match win → success pattern
  React.useEffect(() => {
    if (game?.winnerIdx === null || game?.winnerIdx === undefined) return;
    haptics.success();
  }, [game?.winnerIdx, haptics]);

  // Keyboard shortcuts with debounce for two-digit numbers
  const digitBufferRef = React.useRef<{ value: string; timer: ReturnType<typeof setTimeout> | null }>({
    value: "",
    timer: null,
  });

  const flushDigit = React.useCallback(() => {
    const buf = digitBufferRef.current;
    if (!buf.value) return;
    const n = parseInt(buf.value, 10);
    buf.value = "";
    if (buf.timer) {
      clearTimeout(buf.timer);
      buf.timer = null;
    }
    if (!Number.isNaN(n) && n >= 1 && n <= 20) {
      pressDigit(n);
    }
  }, [pressDigit]);

  React.useEffect(() => {
    if (!game) return;
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();

      if (/^[0-9]$/.test(e.key)) {
        const buf = digitBufferRef.current;
        const candidate = (buf.value + e.key);
        const num = parseInt(candidate, 10);
        if (num >= 1 && num <= 20) {
          buf.value = candidate;
          if (buf.timer) clearTimeout(buf.timer);
          // If we already have 2 digits or current first-digit can't grow valid, fire fast
          if (buf.value.length >= 2) {
            flushDigit();
          } else {
            buf.timer = setTimeout(flushDigit, 300);
          }
        } else if (e.key !== "0") {
          // single 0 = miss handled by 'm' instead
          // fallback: flush current and try this digit alone
          flushDigit();
          const single = parseInt(e.key, 10);
          if (single >= 1 && single <= 9) pressDigit(single);
        }
        return;
      }

      switch (k) {
        case "d":
          toggleMult(2);
          break;
        case "t":
          toggleMult(3);
          break;
        case "b":
          pressBull();
          break;
        case "y":
          pressBullseye();
          break;
        case "m":
          pressMiss();
          break;
        case "backspace":
          undo();
          break;
        case "enter":
          flushDigit();
          endVisit();
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      if (digitBufferRef.current.timer) clearTimeout(digitBufferRef.current.timer);
    };
  }, [game, pressDigit, pressBull, pressBullseye, pressMiss, toggleMult, endVisit, undo, flushDigit]);

  if (!hydrated) {
    return (
      <div className="text-center py-20 font-kalam text-ink/60">Lade…</div>
    );
  }

  if (!game) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <h2 className="font-caveat text-4xl">Kein laufendes Spiel</h2>
        <Button variant="primary" size="lg" onClick={() => router.push("/")}>
          Zur Einrichtung
        </Button>
      </div>
    );
  }

  const finishLabel =
    game.settings.finish === "double" ? "Double Out" :
    game.settings.finish === "master" ? "Master Out" : "Straight Out";

  return (
    <div className="flex flex-col gap-4">
      {/* Topbar */}
      <header className="flex items-center justify-between gap-3">
        <div className="font-kalam text-sm text-ink/70 leading-tight">
          {game.settings.start} · {finishLabel} · Sets bis {game.settings.setsTarget} · Legs {game.settings.legsPerSet}
        </div>
        <Button
          variant="outline"
          size="sm"
          rotate="-0.3deg"
          onClick={() => {
            reset();
            router.push("/");
          }}
        >
          <RotateCcw className="h-4 w-4 mr-1.5" />
          Einstellungen
        </Button>
      </header>

      {/* Player cards */}
      <div className={`grid gap-3 ${game.players.length > 1 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
        {game.players.map((_, idx) => (
          <PlayerCard
            key={idx}
            state={game}
            index={idx}
            rotate={idx % 2 === 0 ? "rotate(-0.4deg)" : "rotate(0.4deg)"}
          />
        ))}
      </div>

      {/* Meta bar */}
      <MetaBar state={game} />

      {/* Keypad */}
      <Keypad
        state={game}
        onDigit={pressDigit}
        onBull={pressBull}
        onBullseye={pressBullseye}
        onMiss={pressMiss}
        onToggleMult={toggleMult}
        onEndVisit={endVisit}
        onUndo={undo}
      />

      <WinnerDialog state={game} />
    </div>
  );
}
