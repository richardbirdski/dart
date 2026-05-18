import type { FinishMode, Multiplier } from "@/types/game";

const DOUBLE_OUT_TABLE: Record<number, string> = {
  170: "T20 T20 Bull",
  167: "T20 T19 Bull",
  164: "T20 T18 Bull",
  161: "T20 T17 Bull",
  160: "T20 T20 D20",
  158: "T20 T20 D19",
  157: "T20 T19 D20",
  156: "T20 T20 D18",
  155: "T20 T19 D19",
  154: "T20 T18 D20",
  153: "T20 T19 D18",
  152: "T20 T20 D16",
  151: "T20 T17 D20",
  150: "T20 T18 D18",
  149: "T20 T19 D16",
  148: "T20 T16 D20",
  147: "T20 T17 D18",
  146: "T20 T18 D16",
  145: "T20 T15 D20",
  144: "T20 T20 D12",
  143: "T20 T17 D16",
  142: "T20 T14 D20",
  141: "T20 T15 D18",
  140: "T20 T16 D16",
  139: "T20 T13 D20",
  138: "T20 T18 D12",
  137: "T20 T15 D16",
  136: "T20 T20 D8",
  135: "T20 T17 D12",
  134: "T20 T14 D16",
  133: "T20 T19 D8",
  132: "T20 T16 D12",
  131: "T20 T13 D16",
  130: "T20 T18 D8",
  129: "T19 T16 D12",
  128: "T18 T14 D16",
  127: "T20 T17 D8",
  126: "T19 T19 D6",
  125: "T20 T15 D10",
  124: "T20 T16 D8",
  123: "T19 T16 D9",
  122: "T18 T18 D7",
  121: "T20 T11 D14",
  120: "T20 S20 D20",
  119: "T19 T12 D13",
  118: "T20 S18 D20",
  117: "T20 S17 D20",
  116: "T20 S16 D20",
  115: "T20 S15 D20",
  114: "T20 S14 D20",
  113: "T20 S13 D20",
  112: "T20 S12 D20",
  111: "T20 S19 D17",
  110: "T20 S10 D20",
  109: "T20 S9 D20",
  108: "T20 S16 D16",
  107: "T19 S10 D20",
  106: "T20 S6 D20",
  105: "T20 S5 D20",
  104: "T18 S18 D16",
  103: "T19 S10 D18",
  102: "T20 S10 D16",
  101: "T17 S10 D20",
  100: "T20 D20",
  99: "T19 S10 D16",
  98: "T20 D19",
  97: "T19 D20",
  96: "T20 D18",
  95: "T19 D19",
  94: "T18 D20",
  93: "T19 D18",
  92: "T20 D16",
  91: "T17 D20",
  90: "T18 D18",
  89: "T19 D16",
  88: "T16 D20",
  87: "T17 D18",
  86: "T18 D16",
  85: "T15 D20",
  84: "T20 D12",
  83: "T17 D16",
  82: "T14 D20",
  81: "T15 D18",
  80: "T20 D10",
  79: "T13 D20",
  78: "T18 D12",
  77: "T19 D10",
  76: "T20 D8",
  75: "T17 D12",
  74: "T14 D16",
  73: "T19 D8",
  72: "T16 D12",
  71: "T13 D16",
  70: "T18 D8",
  69: "T19 D6",
  68: "T20 D4",
  67: "T17 D8",
  66: "T10 D18",
  65: "T19 D4",
  64: "T16 D8",
  63: "T13 D12",
  62: "T10 D16",
  61: "T15 D8",
  60: "S20 D20",
  59: "S19 D20",
  58: "S18 D20",
  57: "S17 D20",
  56: "S16 D20",
  55: "S15 D20",
  54: "S14 D20",
  53: "S13 D20",
  52: "S12 D20",
  51: "S11 D20",
  50: "Bull",
  49: "S17 D16",
  48: "S16 D16",
  47: "S15 D16",
  46: "S14 D16",
  45: "S13 D16",
  44: "S12 D16",
  43: "S11 D16",
  42: "S10 D16",
  41: "S9 D16",
  40: "D20",
  39: "S7 D16",
  38: "D19",
  37: "S5 D16",
  36: "D18",
  35: "S3 D16",
  34: "D17",
  33: "S1 D16",
  32: "D16",
  31: "S15 D8",
  30: "D15",
  29: "S13 D8",
  28: "D14",
  27: "S11 D8",
  26: "D13",
  25: "S9 D8",
  24: "D12",
  23: "S7 D8",
  22: "D11",
  21: "S5 D8",
  20: "D10",
  19: "S3 D8",
  18: "D9",
  17: "S1 D8",
  16: "D8",
  14: "D7",
  12: "D6",
  10: "D5",
  8: "D4",
  6: "D3",
  4: "D2",
  2: "D1",
};

const formatDart = (base: number, mult: number) => {
  if (base === 25 && mult === 2) return "Bull";
  if (base === 25) return "25";
  if (mult === 3) return `T${base}`;
  if (mult === 2) return `D${base}`;
  return `S${base}`;
};

const dartValues: { base: number; mult: 1 | 2 | 3 }[] = (() => {
  const arr: { base: number; mult: 1 | 2 | 3 }[] = [];
  for (let b = 1; b <= 20; b++) {
    arr.push({ base: b, mult: 1 });
    arr.push({ base: b, mult: 2 });
    arr.push({ base: b, mult: 3 });
  }
  arr.push({ base: 25, mult: 1 });
  arr.push({ base: 25, mult: 2 });
  return arr;
})();

const isFinishingDart = (mult: 1 | 2 | 3, base: number, mode: FinishMode): boolean => {
  if (mode === "straight") return true;
  if (mode === "double") {
    return mult === 2;
  }
  if (base === 25) return mult === 2;
  return mult === 2 || mult === 3;
};

const findRoute = (
  remaining: number,
  dartsLeft: number,
  mode: FinishMode
): { base: number; mult: 1 | 2 | 3 }[] | null => {
  if (remaining === 0) return [];
  if (dartsLeft === 0) return null;

  if (dartsLeft === 1) {
    for (const d of dartValues) {
      const v = d.base * d.mult;
      if (v === remaining && isFinishingDart(d.mult, d.base, mode)) {
        return [d];
      }
    }
    return null;
  }

  const sorted = [...dartValues].sort((a, b) => b.base * b.mult - a.base * a.mult);
  for (const d of sorted) {
    const v = d.base * d.mult;
    if (v >= remaining) continue;
    const rest = findRoute(remaining - v, dartsLeft - 1, mode);
    if (rest) return [d, ...rest];
  }
  return null;
};

export function getCheckoutHint(
  score: number,
  mode: FinishMode,
  dartsLeft: number = 3
): string | null {
  if (score <= 1) return null;
  if (score > 170) return null;
  if (mode === "straight") return null;

  if (mode === "double") {
    const hint = DOUBLE_OUT_TABLE[score];
    if (hint) {
      const parts = hint.split(" ");
      if (parts.length <= dartsLeft) return hint;
    }
    return null;
  }

  const route = findRoute(score, dartsLeft, mode);
  if (!route) return null;
  return route.map((d) => formatDart(d.base, d.mult)).join(" ");
}

export function canFinishOn(
  base: number,
  mult: Multiplier,
  mode: FinishMode
): boolean {
  if (mode === "straight") return true;
  if (mode === "double") {
    if (base === 25) return mult === 2;
    return mult === 2;
  }
  if (base === 25) return mult === 2;
  return mult === 2 || mult === 3;
}
