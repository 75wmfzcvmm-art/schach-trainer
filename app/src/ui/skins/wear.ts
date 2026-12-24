/** Welche Figur auf dem Brett welchen Skin trägt. Skins gehören zu Startfiguren (e2, g1 …) der eigenen Seite. */
import type { Side } from "../../core/types";
import type { Man } from "../components/boardModel";
import type { SkinId } from "./art";

export interface WornSkins { side: Side; worn: Record<string, string> }

const mirror = (sq: string, side: Side) => (side === "white" ? sq : `${sq[0]}${9 - Number(sq[1])}`);
const farbe = (sq: string) => (sq.charCodeAt(0) - 97 + Number(sq[1])) % 2 === 1;
const dist = (a: string, b: string) => Math.hypot(a.charCodeAt(0) - b.charCodeAt(0), Number(a[1]) - Number(b[1]));

/**
 * Ordnet Skins den eigenen Figuren zu. Bisherige Zuordnung (prev, nach Figuren-Kennung) bleibt, solange die Figur noch da ist,
 * damit ein Skin beim Ziehen nicht springt. Neue Zuordnung: gleiche Art, Läufer auf gleicher Feldfarbe, sonst die nächste zum Startfeld.
 */
export function assignSkins(men: Man[], skins: WornSkins | undefined, prev: Map<number, SkinId> = new Map(), prevMen: number[] = []): Map<number, SkinId> {
  const out = new Map<number, SkinId>();
  if (!skins) return out;
  const own = men.filter(m => m.color === skins.side);
  const wanted = Object.entries(skins.worn);
  const done = new Set<string>();
  for (const [platz, id] of wanted) {
    const keep = own.find(m => prev.get(m.id) === id && id.startsWith(`${m.role}-`));
    if (keep) { out.set(keep.id, id as SkinId); done.add(platz); }
  }
  // Kennt das Brett schon Figuren von vorher, ist es dieselbe Partie: Ein Skin, dessen Figur fehlt
  // (geschlagen, umgewandelt), bleibt weg – sonst springt er mitten im Spiel auf eine Nachbarfigur.
  const known = new Set(prevMen);
  // Kommt genau eine Figur dazu, wurde ein Schlagzug zurückgenommen: Nur ein Skin dieser Art darf wieder erscheinen, und zwar auf ihr.
  // Kommen mehrere dazu (neue Karte, Sprung zum Anfang), ist es eine neue Stellung: dann neu verteilen.
  const sameGame = men.some(m => known.has(m.id)) && men.length <= prevMen.length + 1;
  const back = sameGame && men.length === prevMen.length + 1 ? own.find(m => !known.has(m.id)) : undefined;
  const here = new Set(men.map(m => m.id));
  const gone = new Map([...prev].filter(([holder]) => !here.has(holder)).map(([holder, skin]) => [skin, holder]));
  for (const [platz, id] of wanted) {
    if (done.has(platz)) continue;
    // Bleibt bei der verschwundenen Figur hängen (nicht sichtbar), bis eine neue Stellung kommt.
    const ghost = sameGame ? gone.get(id as SkinId) : undefined;
    if (ghost !== undefined && back && !out.has(back.id) && id.startsWith(`${back.role}-`)) { out.set(back.id, id as SkinId); continue; }
    if (ghost !== undefined) { out.set(ghost, id as SkinId); continue; }
    const start = mirror(platz, skins.side);
    const free = own.filter(m => !out.has(m.id) && id.startsWith(`${m.role}-`));
    const pool = id.startsWith("bishop-") ? free.filter(m => farbe(m.square) === farbe(start)) : free;
    const best = pool.sort((a, b) => dist(a.square, start) - dist(b.square, start))[0];
    if (best) out.set(best.id, id as SkinId);
  }
  return out;
}
