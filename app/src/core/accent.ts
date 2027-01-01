/** Gambis Akzent je Eröffnung (Land der Eröffnung); ohne Landesbezug die normale Stimme. */
export type Accent = "it" | "fr" | "gb" | "scotland" | "at" | "nordic" | "in";
export const ACCENTS: Accent[] = ["it", "fr", "gb", "scotland", "at", "nordic", "in"];

const BY_SLUG: Record<string, Accent> = {
  "italian-game-white": "it", "italian-game-black": "it",
  "sicilian-defense-alapin-variation-white": "it", "sicilian-defense-black": "it",
  "french-defense-advance-variation-white": "fr", "french-defense-black": "fr", "philidor-defense-black": "fr",
  "london-system-white": "gb", "queens-gambit-white": "gb", "english-opening-white": "gb",
  "scotch-game-white": "scotland",
  "vienna-game-white": "at", "vienna-gambit-white": "at",
  "scandinavian-defense-black": "nordic",
  "kings-indian-defense-black": "in", "kings-indian-attack-white": "in",
};

export const accentOf = (slug: string): Accent | null => BY_SLUG[slug] ?? null;
