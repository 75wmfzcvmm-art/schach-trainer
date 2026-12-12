import { Check, GraduationCap, X, Zap } from "lucide-preact";
import type { ComponentChildren } from "preact";

export type BadgeKind = "correct" | "wrong" | "playable" | "book" | "strong" | "solid" | "inaccuracy" | "mistake" | "blunder";

export const BADGES: Record<BadgeKind, { label: string; color: string; glyph: ComponentChildren }> = {
  correct: { label: "Richtig", color: "var(--mint)", glyph: <Check strokeWidth={3.5} /> },
  wrong: { label: "Falsch", color: "var(--coral)", glyph: <X strokeWidth={3.5} /> },
  playable: { label: "Auch gut", color: "var(--v-playable)", glyph: "≈" },
  book: { label: "Theorie", color: "var(--v-book)", glyph: <GraduationCap strokeWidth={2.5} /> },
  strong: { label: "Stark", color: "var(--v-strong)", glyph: <Zap strokeWidth={2.5} fill="currentColor" /> },
  solid: { label: "Solide", color: "var(--v-solid)", glyph: <Check strokeWidth={3.5} /> },
  inaccuracy: { label: "Ungenau", color: "var(--v-inaccuracy)", glyph: "?!" },
  mistake: { label: "Fehler", color: "var(--v-mistake)", glyph: "?" },
  blunder: { label: "Patzer", color: "var(--v-blunder)", glyph: "??" },
};

export function Badge({ kind, large }: { kind: BadgeKind; large?: boolean }) {
  const b = BADGES[kind];
  return (
    <span class={`badge ${large ? "badge--lg" : ""}`} style={{ "--badge": b.color }} aria-label={b.label} title={b.label} role="img">
      {b.glyph}
    </span>
  );
}
