"use client";

import * as React from "react";
import { ChevronLeft } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioOption } from "@/components/ui/radio-group";
import { useSettings } from "@/lib/store";
import type { FinishMode, StartScore } from "@/types/game";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface RowProps {
  label: string;
  children: React.ReactNode;
}

function Row({ label, children }: RowProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-kalam text-sm text-ink/60 uppercase tracking-wide">
        {label}
      </span>
      {children}
    </div>
  );
}

export function GameSettingsModal({ open, onOpenChange }: Props) {
  const { start, finish, legsPerSet, setsTarget, setSettings } = useSettings();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="max-w-md p-0 overflow-hidden sheet-bg"
      >
        {/* Header */}
        <div className="flex items-center gap-2 px-4 pt-4 pb-2 border-b-2 border-dashed border-ink/30">
          <button
            type="button"
            aria-label="Zurück"
            onClick={() => onOpenChange(false)}
            className="h-9 w-9 inline-flex items-center justify-center text-ink hover:bg-ink/5 rounded-[6px_9px_5px_8px]"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <DialogTitle className="font-caveat text-3xl flex-1 text-center pr-9">
            <span className="title-underline">Spielmodus</span>
          </DialogTitle>
        </div>

        {/* Body */}
        <div className="px-5 py-5 flex flex-col gap-5 max-h-[70vh] overflow-y-auto">
          <Row label="Start">
            <RadioGroup
              value={String(start)}
              onValueChange={(v) => setSettings({ start: Number(v) as StartScore })}
            >
              {[301, 501, 701].map((n) => (
                <RadioOption key={n} value={String(n)} label={String(n)} />
              ))}
            </RadioGroup>
          </Row>

          <Row label="Finish">
            <RadioGroup
              value={finish}
              onValueChange={(v) => setSettings({ finish: v as FinishMode })}
            >
              <RadioOption value="straight" label="Straight Out" />
              <RadioOption value="double" label="Double Out" />
              <RadioOption value="master" label="Master Out" />
            </RadioGroup>
          </Row>

          <Row label="Legs pro Set">
            <RadioGroup
              value={String(legsPerSet)}
              onValueChange={(v) => setSettings({ legsPerSet: Number(v) })}
            >
              {[1, 3, 5].map((n) => (
                <RadioOption key={n} value={String(n)} label={String(n)} />
              ))}
            </RadioGroup>
          </Row>

          <Row label="Sets bis">
            <RadioGroup
              value={String(setsTarget)}
              onValueChange={(v) => setSettings({ setsTarget: Number(v) })}
            >
              {[1, 2, 3, 5].map((n) => (
                <RadioOption key={n} value={String(n)} label={String(n)} />
              ))}
            </RadioGroup>
          </Row>
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 pt-2 border-t-2 border-dashed border-ink/30">
          <Button
            variant="primary"
            size="lg"
            rotate="-0.3deg"
            className="w-full font-caveat text-2xl"
            onClick={() => onOpenChange(false)}
          >
            Übernehmen
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
