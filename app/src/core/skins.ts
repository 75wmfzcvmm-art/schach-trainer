/** Ein einzelner dauerhaft zuweisbarer Schachfigurenplatz. */
export type PieceSlot = 'king'|'queen'|'rook-a'|'rook-h'|'knight-b'|'knight-g'|'bishop-c'|'bishop-f'|'pawn-a'|'pawn-b'|'pawn-c'|'pawn-d'|'pawn-e'|'pawn-f'|'pawn-g'|'pawn-h';

/** Deutsche Bezeichnung aller Figurenplätze. */
export const SLOT_LABEL: Record<PieceSlot, string> = {
  king: 'König', queen: 'Dame', 'rook-a': 'a-Turm', 'rook-h': 'h-Turm',
  'knight-b': 'b-Springer', 'knight-g': 'g-Springer', 'bishop-c': 'c-Läufer', 'bishop-f': 'f-Läufer',
  'pawn-a': 'a-Bauer', 'pawn-b': 'b-Bauer', 'pawn-c': 'c-Bauer', 'pawn-d': 'd-Bauer',
  'pawn-e': 'e-Bauer', 'pawn-f': 'f-Bauer', 'pawn-g': 'g-Bauer', 'pawn-h': 'h-Bauer',
};

/** Ein kaufbarer Skin mit optionalem jährlich wiederkehrendem Zeitraum. */
export interface Skin {
  id: string;
  slot: PieceSlot;
  name: string;
  emoji: string;
  price: number;
  special?: { label: string; from: [number, number]; to: [number, number] };
}

/** Alle verfügbaren Figuren-Skins. */
export const SKINS: Skin[] = [
  { id: 'king-echter-koenig', slot: 'king', name: 'Echter König', emoji: '👑', price: 500 },
  { id: 'queen-zauberin', slot: 'queen', name: 'Zauberin', emoji: '🪄', price: 450 },
  { id: 'rook-a-burgturm', slot: 'rook-a', name: 'Burgturm', emoji: '🏰', price: 300 },
  { id: 'rook-h-leuchtturm', slot: 'rook-h', name: 'Leuchtturm', emoji: '🗼', price: 300 },
  { id: 'knight-b-ritter', slot: 'knight-b', name: 'Ritter', emoji: '⚔️', price: 300 },
  { id: 'knight-g-einhorn', slot: 'knight-g', name: 'Einhorn', emoji: '🦄', price: 300 },
  { id: 'bishop-c-zauberer', slot: 'bishop-c', name: 'Zauberer', emoji: '🧙', price: 300 },
  { id: 'bishop-f-astronaut', slot: 'bishop-f', name: 'Astronaut', emoji: '🚀', price: 300 },
  { id: 'pawn-a-pirat', slot: 'pawn-a', name: 'Pirat', emoji: '🏴‍☠️', price: 200 },
  { id: 'pawn-b-koch', slot: 'pawn-b', name: 'Koch', emoji: '👨‍🍳', price: 200 },
  { id: 'pawn-c-detektiv', slot: 'pawn-c', name: 'Detektiv', emoji: '🔍', price: 200 },
  { id: 'pawn-d-fussballer', slot: 'pawn-d', name: 'Fußballer', emoji: '⚽', price: 200 },
  { id: 'pawn-e-knappe', slot: 'pawn-e', name: 'Knappe', emoji: '🛡️', price: 200 },
  { id: 'pawn-f-italiener', slot: 'pawn-f', name: 'Italiener', emoji: '🍕', price: 200 },
  { id: 'pawn-g-musiker', slot: 'pawn-g', name: 'Musiker', emoji: '🎸', price: 200 },
  { id: 'pawn-h-feuerwehrmann', slot: 'pawn-h', name: 'Feuerwehrmann', emoji: '🚒', price: 200 },
  { id: 'king-weihnachtsmann', slot: 'king', name: 'Weihnachtsmann', emoji: '🎅', price: 400,
    special: { label: 'Weihnachts-Spezial', from: [12, 1], to: [12, 26] } },
];

/** Prüft, ob ein Skin am lokalen Datum verfügbar ist. */
export function isAvailable(skin: Skin, now: Date): boolean {
  if (!skin.special) return true;
  const date = now.getMonth() * 100 + now.getDate();
  const from = (skin.special.from[0] - 1) * 100 + skin.special.from[1];
  const to = (skin.special.to[0] - 1) * 100 + skin.special.to[1];
  return date >= from && date <= to;
}

/** Prüft Kaufbesitz, Verfügbarkeit und ausreichendes Guthaben in dieser Reihenfolge. */
export function canBuy(skin: Skin, balance: number, owned: string[], now: Date): BuyCheck {
  if (owned.includes(skin.id)) return { ok: false, reason: 'owned' };
  if (!isAvailable(skin, now)) return { ok: false, reason: 'unavailable' };
  if (balance < skin.price) return { ok: false, reason: 'too-expensive' };
  return { ok: true };
}

/** Liefert kaufbare und bereits gekaufte Skins in der Katalogreihenfolge. */
export function shopList(now: Date, owned: string[]): Skin[] {
  return SKINS.filter((skin) => owned.includes(skin.id) || isAvailable(skin, now));
}

/** Ergebnis einer Kaufprüfung. */
export type BuyCheck = { ok: true } | { ok: false; reason: 'owned' | 'unavailable' | 'too-expensive' };
