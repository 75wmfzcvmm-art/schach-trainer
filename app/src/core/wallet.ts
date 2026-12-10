/** XP-Konto und Figuren-Skins (Design: docs/superpowers/specs/2026-12-10-xp-skins-design.md). */
import { getMeta, putMeta } from "../data/db";
import { canBuy, SKINS, type BuyCheck, type PieceSlot, type Skin } from "./skins";

export interface Wallet {
  /** Alle je verdienten XP (bestimmen die Stufe). */
  earned: number;
  /** Im Shop ausgegebene XP. */
  spent: number;
  owned: string[];
  equipped: Partial<Record<PieceSlot, string>>;
}

const KEY = "wallet";
const EMPTY: Wallet = { earned: 0, spent: 0, owned: [], equipped: {} };

export const balanceOf = (w: Wallet): number => Math.max(0, w.earned - w.spent);

export async function loadWallet(): Promise<Wallet> {
  const w = await getMeta<Partial<Wallet>>(KEY);
  return { ...EMPTY, ...w, owned: [...(w?.owned ?? [])], equipped: { ...(w?.equipped ?? {}) } };
}

const save = (w: Wallet) => putMeta(KEY, w);

/** Stand aus einer Sicherung mit dem eigenen zusammenführen und speichern. */
export async function restoreWallet(file: Partial<Wallet>): Promise<void> {
  await save(mergeWallet(await loadWallet(), file));
}

/** Verdiente XP gutschreiben; gibt den neuen Stand zurück. */
export async function addXp(n: number): Promise<Wallet> {
  const w = await loadWallet();
  if (!(n > 0)) return w;
  const next = { ...w, earned: w.earned + Math.round(n) };
  await save(next);
  return next;
}

/** Skin kaufen: XP abziehen, für immer behalten und gleich an seine Figur setzen. */
export async function buySkin(skin: Skin, now = new Date()): Promise<BuyCheck> {
  const w = await loadWallet();
  const check = canBuy(skin, balanceOf(w), w.owned, now);
  if (!check.ok) return check;
  await save({ ...w, spent: w.spent + skin.price, owned: [...w.owned, skin.id], equipped: { ...w.equipped, [skin.slot]: skin.id } });
  return check;
}

/** Gekauften Skin an seine Figur setzen, oder mit null zurück auf „Standard“. */
export async function equipSkin(slot: PieceSlot, skinId: string | null): Promise<void> {
  const w = await loadWallet();
  const equipped = { ...w.equipped };
  if (skinId === null) delete equipped[slot];
  else {
    const skin = SKINS.find(s => s.id === skinId);
    if (!skin || skin.slot !== slot || !w.owned.includes(skinId)) return;
    equipped[slot] = skinId;
  }
  await save({ ...w, equipped });
}

/** Sicherung wiederherstellen: höherer Stand gewinnt, gekaufte Skins von beiden Seiten bleiben. */
export function mergeWallet(mine: Wallet, file: Partial<Wallet> = {}): Wallet {
  const fileEarned = file.earned ?? 0;
  const useFile = fileEarned > mine.earned;
  return {
    earned: useFile ? fileEarned : mine.earned,
    spent: useFile ? file.spent ?? 0 : mine.spent,
    owned: [...new Set([...mine.owned, ...(file.owned ?? [])])].sort(),
    equipped: { ...(file.equipped ?? {}), ...mine.equipped },
  };
}

/** Emoji je Feld für die Platzhalter auf dem Brett (nur angezogene Skins). */
export function equippedEmoji(w: Wallet): Partial<Record<PieceSlot, string>> {
  const out: Partial<Record<PieceSlot, string>> = {};
  for (const [slot, id] of Object.entries(w.equipped) as [PieceSlot, string][]) {
    const skin = SKINS.find(s => s.id === id);
    if (skin) out[slot] = skin.emoji;
  }
  return out;
}
