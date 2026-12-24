/* Figuren-Skins als SVG-Text (Raster 45 × 45): 47 Skins in Teams, im Stil der eigenen Figuren. Zeichnungen in set2/, Entwurf in docs/produkt/figuren/skins-2d/. */
import type { Side } from "../../core/types";
import { BACKSTUBE } from "./set2/backstube";
import { BURG } from "./set2/burg";
import { kit, type Zeichnung } from "./set2/kit";
import { MEER } from "./set2/meer";
import { STADT } from "./set2/stadt";
import { WELTALL } from "./set2/weltall";
import { WIESE } from "./set2/wiese";
import { WINTER } from "./set2/winter";
import { ZAUBER } from "./set2/zauber";

const ZEICHNUNGEN = { ...BURG, ...ZAUBER, ...MEER, ...WELTALL, ...WINTER, ...WIESE, ...BACKSTUBE, ...STADT };
export type SkinId = keyof typeof ZEICHNUNGEN;
export const SKIN_IDS = Object.keys(ZEICHNUNGEN) as SkinId[];

/**
 * Skin als fertiges SVG. Jeder Aufruf vergibt neue clipPath-IDs (derselbe Skin darf mehrmals auf der Seite stehen).
 * In der Oberfläche `<SkinArt>` benutzen: Das zeichnet nur bei einem anderen Skin neu.
 */
export function skinSvg(id: SkinId, side: Side): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" aria-hidden="true">${(ZEICHNUNGEN[id] as Zeichnung)(kit(side))}</svg>`;
}
