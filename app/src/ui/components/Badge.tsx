import { BookOpen, Check, Star, ThumbsUp, X } from "lucide-preact";
import type { ComponentChildren } from "preact";

export type BadgeKind = "correct" | "wrong" | "playable" | "brilliant" | "great" | "best" | "excellent" | "good"
  | "book" | "inaccuracy" | "mistake" | "blunder" | "miss";

export const BADGES: Record<BadgeKind, { label: string; color: string; glyph: ComponentChildren }> = {
  correct: { label: "Richtig", color: "var(--mint)", glyph: <Check strokeWidth={3.5} /> },
  wrong: { label: "Falsch", color: "var(--coral)", glyph: <X strokeWidth={3.5} /> },
  playable: { label: "Auch gut", color: "var(--v-playable)", glyph: "≈" },
  brilliant: { label: "Brillant", color: "var(--v-brilliant)", glyph: "!!" },
  great: { label: "Großartig", color: "var(--v-great)", glyph: "!" },
  best: { label: "Bester Zug", color: "var(--v-best)", glyph: <Star strokeWidth={3} fill="currentColor" /> },
  excellent: { label: "Exzellent", color: "var(--v-excellent)", glyph: <ThumbsUp strokeWidth={3} /> },
  good: { label: "Gut", color: "var(--v-good)", glyph: <Check strokeWidth={3.5} /> },
  book: { label: "Buchzug", color: "var(--v-book)", glyph: <BookOpen strokeWidth={3} /> },
  inaccuracy: { label: "Ungenauigkeit", color: "var(--v-inaccuracy)", glyph: "?!" },
  mistake: { label: "Fehler", color: "var(--v-mistake)", glyph: "?" },
  blunder: { label: "Patzer", color: "var(--v-blunder)", glyph: "??" },
  miss: { label: "Verpasst", color: "var(--v-miss)", glyph: <X strokeWidth={3.5} /> },
};

export function Badge({ kind, large }: { kind: BadgeKind; large?: boolean }) {
  const b = BADGES[kind];
  return (
    <span class={`badge ${large ? "badge--lg" : ""}`} style={{ "--badge": b.color }} aria-label={b.label} title={b.label} role="img">
      {b.glyph}
    </span>
  );
}
