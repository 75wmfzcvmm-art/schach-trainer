import type { View } from "./router";

/** Spielkram (Shop, Skins, Geschenk, Album, Tagesaufgaben, Truhe, Wochenrückblick, Herausforderung).
 *  Ausgeblendet, nicht gelöscht: auf true stellen, um alles zurückzuholen. */
export const extras = { on: false };

const HIDDEN: View[] = ["shop", "album", "challenge"];
export const visibleView = (v: View): View => (!extras.on && HIDDEN.includes(v) ? "home" : v);
