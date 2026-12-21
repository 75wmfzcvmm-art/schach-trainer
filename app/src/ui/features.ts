import type { View } from "./router";

/** Spielkram (Rangliste, Shop, Skins, Geschenk, Album, Blitze, Tagesaufgaben, Truhe, Wochenrückblick, Herausforderung).
 *  Ausgeblendet, nicht gelöscht: auf true stellen, um alles zurückzuholen. */
export const extras = { on: false };

const HIDDEN: View[] = ["ranking", "shop", "album", "challenge"];
export const visibleView = (v: View): View => (!extras.on && HIDDEN.includes(v) ? "home" : v);
