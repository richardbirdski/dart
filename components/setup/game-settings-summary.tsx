"use client";

import * as React from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/lib/store";
import type { FinishMode } from "@/types/game";

const finishLabel = (m: FinishMode): string =>
  m === "double" ? "Double Out" : m === "master" ? "Master Out" : "Straight Out";

interface Props {
  onEdit: () => void;
}

export function GameSettingsSummary({ onEdit }: Props) {
  const { start, finish, legsPerSet, setsTarget } = useSettings();

  const rows: { label: string; value: string }[] = [
    { label: "Start", value: String(start) },
    { label: "Finish", value: finishLabel(finish) },
    { label: "Legs", value: String(legsPerSet) },
    { label: "Sets", value: String(setsTarget) },
  ];

  return (
    <section
      className="note px-4 py-3"
      style={{ transform: "rotate(-0.3deg)" }}
      aria-label="Spielmodus-Zusammenfassung"
    >
      <div className="flex items-start justify-between gap-3">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 flex-1 min-w-0">
          {rows.map((r) => (
            <React.Fragment key={r.label}>
              <dt className="font-kalam text-sm text-ink/55 self-center">
                {r.label}
              </dt>
              <dd className="font-caveat text-2xl leading-tight truncate">
                {r.value}
              </dd>
            </React.Fragment>
          ))}
        </dl>
        <Button
          variant="outline"
          size="sm"
          onClick={onEdit}
          rotate="0.4deg"
          aria-label="Spielmodus bearbeiten"
          className="self-end shrink-0"
        >
          <Pencil className="h-4 w-4 mr-1.5" />
          Edit
        </Button>
      </div>
    </section>
  );
}
