import type { View } from "./router";

/** Spielkram (Geschenk, Tagesaufgaben, Truhe, Wochenrückblick, Herausforderung).
 *  Ausgeblendet, nicht gelöscht: auf true stellen, um alles zurückzuholen. */
export const extras = { on: false };

/** Shop, Skins und Sammelalbum (Tobias 2026-12-21: wieder drin). Eigener Schalter, damit „extras“ den Rest weiter ausblendet. */
export const sammlung = { on: true };

export const visibleView = (v: View): View =>
  (!extras.on && v === "challenge") || (!sammlung.on && (v === "shop" || v === "album")) ? "home" : v;
