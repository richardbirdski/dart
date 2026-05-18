"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RosterModal } from "@/components/setup/roster-modal";
import { GameSettingsSummary } from "@/components/setup/game-settings-summary";
import { GameSettingsModal } from "@/components/setup/game-settings-modal";
import { useRoster, useSettings, useGame } from "@/lib/store";

export default function SetupPage() {
  const router = useRouter();
  const { selected, clearSelected } = useRoster();
  const { start, finish, setsTarget, legsPerSet } = useSettings();
  const initGame = useGame((s) => s.init);

  const [rosterOpen, setRosterOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [randomStarter, setRandomStarter] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => setHydrated(true), []);

  const players = selected.filter((n): n is string => !!n);
  const canStart = players.length >= 1;

  const handleStart = () => {
    if (!canStart) {
      // No players selected yet — open the roster so the user can pick or add one
      setRosterOpen(true);
      return;
    }
    const starterIdx =
      randomStarter && players.length > 1
        ? Math.floor(Math.random() * players.length)
        : 0;
    initGame(players, { start, finish, setsTarget, legsPerSet }, starterIdx);
    router.push("/game");
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="text-center">
        <h1 className="font-caveat text-4xl sm:text-5xl text-ink leading-none">
          <span className="title-underline">The Dart Side</span>
        </h1>
        <p className="font-kalam text-ink/70 mt-2 text-sm sm:text-base">
          Lokaler Dart-Zähler · Skizzen-Edition
        </p>
      </header>

      {/* Player slots */}
      <section className="flex flex-col gap-2">
        <h2 className="font-caveat text-2xl sm:text-3xl">Spieler</h2>
        <div className="flex flex-col gap-2">
          {[0, 1].map((idx) => {
            const name = hydrated ? selected[idx] : null;
            const rotate = idx === 0 ? "skew-1" : "skew-2";
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setRosterOpen(true)}
                className={`note ${rotate} px-4 py-3 text-left flex items-center gap-3 hover:bg-paper/80 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none`}
                aria-label={`Spieler ${idx + 1} auswählen`}
              >
                <span className="font-caveat text-xl text-ink/60 w-20 shrink-0">
                  Spieler {idx + 1}
                </span>
                <span className="font-kalam text-lg flex-1 truncate">
                  {name ? (
                    name
                  ) : (
                    <span className="italic text-ink/40">— tippen —</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2 mt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRosterOpen(true)}
            rotate="-0.5deg"
          >
            <Star className="h-4 w-4 mr-1.5" />
            Spieler verwalten
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearSelected}
            rotate="0.4deg"
          >
            <X className="h-4 w-4 mr-1.5" />
            Auswahl löschen
          </Button>
        </div>
      </section>

      {/* Game mode summary (replaces the four separate option groups) */}
      <section className="flex flex-col gap-2">
        <h2 className="font-caveat text-2xl sm:text-3xl">Spielmodus</h2>
        <GameSettingsSummary onEdit={() => setSettingsOpen(true)} />
      </section>

      {/* Random starter */}
      <label className="note skew-2 flex items-center gap-3 px-3 py-2 cursor-pointer">
        <input
          type="checkbox"
          checked={randomStarter}
          onChange={(e) => setRandomStarter(e.target.checked)}
          className="h-5 w-5 accent-accent"
        />
        <span className="font-kalam text-base">
          Zufällige Reihenfolge (wer beginnt)
        </span>
      </label>

      <div className="flex flex-col gap-1">
        <Button
          variant="primary"
          size="lg"
          onClick={handleStart}
          rotate="-0.4deg"
          className="font-caveat text-2xl sm:text-3xl mt-1"
          aria-label={canStart ? "Spiel starten" : "Spieler auswählen"}
        >
          🎯 Spiel starten
        </Button>
        {hydrated && !canStart && (
          <p className="font-kalam text-sm text-ink/60 italic text-center">
            Tippe oben auf einen Spieler-Slot oder hier auf „Spiel starten",
            um einen Spieler hinzuzufügen.
          </p>
        )}
      </div>

      <RosterModal open={rosterOpen} onOpenChange={setRosterOpen} />
      <GameSettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
