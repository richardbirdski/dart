"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useRoster } from "@/lib/store";

interface RosterModalProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function RosterModal({ open, onOpenChange }: RosterModalProps) {
  const { names, selected, addName, removeName, toggleSelected } = useRoster();
  const [adding, setAdding] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Auto-expand the add-input when the roster is empty so the user can type immediately
  React.useEffect(() => {
    if (open && names.length === 0) setAdding(true);
  }, [open, names.length]);

  React.useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    addName(trimmed);
    // If the new name isn't already selected and a slot is free, auto-select it
    const alreadySelected = selected.includes(trimmed);
    const hasFreeSlot = selected.includes(null);
    if (!alreadySelected && hasFreeSlot) {
      toggleSelected(trimmed);
    }
    setNewName("");
    setAdding(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2">
            <DialogTitle className="font-caveat text-3xl">
              <span className="title-underline">Spieler verwalten</span>
            </DialogTitle>
            <button
              type="button"
              aria-label="Spieler hinzufügen"
              onClick={() => setAdding((v) => !v)}
              className="h-9 w-9 mr-8 inline-flex items-center justify-center bg-paper border-2 border-ink rounded-[6px_9px_5px_8px] shadow-[2px_2px_0_#00000022] hover:bg-ink/5"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </DialogHeader>

        {adding && (
          <form onSubmit={handleSubmit} className="mb-3 flex gap-2">
            <Input
              ref={inputRef}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Neuer Spielername"
              maxLength={24}
            />
            <Button type="submit" variant="primary" size="default">
              Hinzu
            </Button>
          </form>
        )}

        <div className="max-h-[50vh] overflow-y-auto pr-1">
          {names.length === 0 ? (
            <p className="font-kalam text-ink/60 italic py-6 text-center">
              Noch keine Spieler. Tippe auf + um anzulegen.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {names.map((n) => {
                const slotIdx = selected.indexOf(n);
                const isSelected = slotIdx >= 0;
                return (
                  <li
                    key={n}
                    className="note flex items-center gap-3 px-3 py-2"
                    style={{ transform: "rotate(-0.3deg)" }}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleSelected(n)}
                      aria-label={`${n} auswählen`}
                    />
                    <span className="font-kalam text-lg flex-1 truncate">{n}</span>
                    {isSelected && (
                      <span className="font-caveat text-base px-2 py-0.5 bg-accent text-paper border-2 border-ink rounded-[4px_7px_3px_6px]">
                        Spieler {slotIdx + 1}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`${n} löschen`}
                      onClick={() => removeName(n)}
                      className="h-8 w-8 inline-flex items-center justify-center text-ink/60 hover:text-accent"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="primary" onClick={() => onOpenChange(false)}>
            Fertig
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
