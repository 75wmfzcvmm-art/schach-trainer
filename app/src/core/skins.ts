/**
 * Shop: Figuren-Skins für einzelne eigene Figuren (Set 2, Preise aus docs/produkt/figuren/entscheidungen.md).
 * Gespeichert: gekaufte Skins und welche Startfigur welchen trägt. Nichts davon geht an einen Server.
 */
import { getMeta, putMeta } from "../data/db";
import { ausgeben } from "./blitze";

export type SkinRole = "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";
export interface SkinInfo { id: string; role: SkinRole; name: string; price: number }

/** Reihenfolge nach Teams: Burg, Zauberwald, Meer, Weltall, Winter, Blumenwiese, Backstube, Stadt. */
export const SKINS: SkinInfo[] = [
  { id: "pawn-knappe", role: "pawn", name: "Knappe", price: 400 },
  { id: "knight-ritterross", role: "knight", name: "Ritterross", price: 2500 },
  { id: "bishop-hofnarr", role: "bishop", name: "Hofnarr", price: 2500 },
  { id: "rook-burgturm", role: "rook", name: "Burgturm", price: 2500 },
  { id: "queen-rose", role: "queen", name: "Rosenkönigin", price: 7000 },
  { id: "king-krone", role: "king", name: "Goldkönig", price: 11000 },
  { id: "pawn-lehrling", role: "pawn", name: "Zauberlehrling", price: 1000 },
  { id: "knight-einhorn", role: "knight", name: "Einhorn", price: 2500 },
  { id: "bishop-zauberer", role: "bishop", name: "Zauberer", price: 2500 },
  { id: "rook-zauberturm", role: "rook", name: "Zauberturm", price: 2500 },
  { id: "queen-zauberin", role: "queen", name: "Zauberin", price: 7000 },
  { id: "king-drache", role: "king", name: "Drachenkönig", price: 11000 },
  { id: "pawn-pirat", role: "pawn", name: "Pirat", price: 1000 },
  { id: "knight-seepferd", role: "knight", name: "Seepferdchen", price: 2500 },
  { id: "bishop-krake", role: "bishop", name: "Krake", price: 2500 },
  { id: "rook-leuchtturm", role: "rook", name: "Leuchtturm", price: 2500 },
  { id: "queen-meer", role: "queen", name: "Meereskönigin", price: 7000 },
  { id: "king-neptun", role: "king", name: "Meereskönig", price: 11000 },
  { id: "pawn-astronaut", role: "pawn", name: "Astronaut", price: 1000 },
  { id: "knight-roboter", role: "knight", name: "Roboterpferd", price: 2500 },
  { id: "bishop-alien", role: "bishop", name: "Alien", price: 2500 },
  { id: "rook-rakete", role: "rook", name: "Rakete", price: 2500 },
  { id: "queen-galaxie", role: "queen", name: "Sternenkönigin", price: 7000 },
  { id: "king-sonne", role: "king", name: "Sonnenkönig", price: 11000 },
  { id: "pawn-schneemann", role: "pawn", name: "Schneemann", price: 1000 },
  { id: "knight-rentier", role: "knight", name: "Rentier", price: 2500 },
  { id: "bishop-tanne", role: "bishop", name: "Tannenbaum", price: 2500 },
  { id: "rook-eisturm", role: "rook", name: "Eisturm", price: 2500 },
  { id: "queen-schnee", role: "queen", name: "Schneekönigin", price: 7000 },
  { id: "king-winter", role: "king", name: "Winterkönig", price: 11000 },
  { id: "king-weihnachtsmann", role: "king", name: "Weihnachtsmann", price: 11000 },
  { id: "pawn-pilz", role: "pawn", name: "Pilz", price: 1000 },
  { id: "knight-waldross", role: "knight", name: "Waldross", price: 2500 },
  { id: "bishop-biene", role: "bishop", name: "Biene", price: 2500 },
  { id: "rook-baumhaus", role: "rook", name: "Baumhaus", price: 2500 },
  { id: "queen-blumen", role: "queen", name: "Blumenkönigin", price: 7000 },
  { id: "king-wald", role: "king", name: "Waldkönig", price: 11000 },
  { id: "pawn-koch", role: "pawn", name: "Koch", price: 1000 },
  { id: "knight-karussell", role: "knight", name: "Karussellpferd", price: 2500 },
  { id: "bishop-eis", role: "bishop", name: "Eistüte", price: 2500 },
  { id: "rook-torte", role: "rook", name: "Tortenturm", price: 2500 },
  { id: "queen-bonbon", role: "queen", name: "Bonbonkönigin", price: 7000 },
  { id: "king-schoko", role: "king", name: "Schokokönig", price: 11000 },
  { id: "pawn-feuerwehr", role: "pawn", name: "Feuerwehr", price: 1000 },
  { id: "pawn-detektiv", role: "pawn", name: "Detektiv", price: 1000 },
  { id: "pawn-fussball", role: "pawn", name: "Fußballer", price: 1000 },
  { id: "pawn-musik", role: "pawn", name: "Musiker", price: 1000 },
];
export const skinById = (id: string) => SKINS.find(s => s.id === id);
export const ROLE_NAME: Record<SkinRole, string> = { pawn: "Bauer", knight: "Springer", bishop: "Läufer", rook: "Turm", queen: "Dame", king: "König" };

const BACK: SkinRole[] = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"];
const FILES = "abcdefgh";
/** Startfelder aus Sicht von Weiß (bei Schwarz gespiegelt: e2 → e7). */
export const PLATZ: Record<string, SkinRole> = Object.fromEntries([...FILES].flatMap((f, i) => [[`${f}2`, "pawn"], [`${f}1`, BACK[i]]]));
/** „Dame“, „König“, sonst „e-Bauer“, „g-Springer“ … */
export const platzName = (p: string) => (PLATZ[p] === "queen" || PLATZ[p] === "king" ? ROLE_NAME[PLATZ[p]] : `${p[0]}-${ROLE_NAME[PLATZ[p]]}`);

export interface SkinState { owned: string[]; worn: Record<string, string> }
const KEY = "skins";
const LEER: SkinState = { owned: [], worn: {} };

export async function loadSkins(): Promise<SkinState> {
  const s = await getMeta<SkinState>(KEY);
  return { owned: s?.owned ?? [], worn: s?.worn ?? {} };
}
const save = (s: SkinState) => putMeta(KEY, s);
/** Kaufen, Anlegen und Wiederherstellen nacheinander: zwei schnelle Tipps lesen nie denselben alten Stand. */
let kette: Promise<unknown> = Promise.resolve();
function nacheinander<T>(f: () => Promise<T>): Promise<T> {
  const next = kette.then(f);
  kette = next.catch(() => undefined);
  return next;
}

/** Skin an eine Startfigur legen; trägt ihn schon eine andere Figur, wechselt er hierher. */
export function anlegen(s: SkinState, platz: string, id: string): SkinState {
  const skin = skinById(id);
  if (!skin || PLATZ[platz] !== skin.role || !s.owned.includes(id)) return s;
  const worn = Object.fromEntries(Object.entries(s.worn).filter(([p, v]) => v !== id && p !== platz));
  return { ...s, worn: { ...worn, [platz]: id } };
}
export function ablegen(s: SkinState, platz: string): SkinState {
  const { [platz]: _weg, ...worn } = s.worn;
  return { ...s, worn };
}

export const wear = (platz: string, id: string): Promise<SkinState> => nacheinander(async () => {
  const s = anlegen(await loadSkins(), platz, id);
  await save(s);
  return s;
});
export const takeOff = (platz: string): Promise<SkinState> => nacheinander(async () => {
  const s = ablegen(await loadSkins(), platz);
  await save(s);
  return s;
});

/** Kaufen: senkt nur das Guthaben, dann gleich anlegen. null, wenn das Guthaben nicht reicht oder der Skin schon gehört. */
export const buy = (platz: string, id: string): Promise<SkinState | null> => nacheinander(async () => {
  const skin = skinById(id);
  const s = await loadSkins();
  if (!skin || s.owned.includes(id) || PLATZ[platz] !== skin.role) return null;
  if (!(await ausgeben(skin.price))) return null;
  const next = anlegen({ ...s, owned: [...s.owned, id] }, platz, id);
  await save(next);
  return next;
});

/** Wiederherstellen: gekaufte Skins vereinigen; angelegte bleiben, fehlende kommen aus der Sicherung. */
export function mergeSkins(a: SkinState, b?: Partial<SkinState> | null): SkinState {
  if (!b) return a;
  const known = new Set(SKINS.map(s => s.id));
  const owned = [...new Set([...a.owned, ...(b.owned ?? [])])].filter(id => known.has(id));
  let out: SkinState = { owned, worn: { ...a.worn } };
  for (const [p, id] of Object.entries(b.worn ?? {})) if (!out.worn[p] && !Object.values(out.worn).includes(id)) out = anlegen(out, p, id);
  return out;
}
export const restoreSkins = (b?: Partial<SkinState> | null): Promise<void> => nacheinander(async () => { await save(mergeSkins(await loadSkins(), b)); });
export const emptySkins = (): SkinState => ({ ...LEER, owned: [], worn: {} });
