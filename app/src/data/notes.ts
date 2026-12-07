/** Zug-Erklärungen je Eröffnung (notes/<slug>.json): laden, im Gerät behalten, Sätze bauen. */
import { getMeta, putMeta } from "./db";
import { getPublicJson } from "./packs";

export interface MoveNote { san: string; why?: string; warn?: string[] }
export interface Variation { name: string; moves: string[] }
export interface Notes { version: 1; entry: string; variations: Variation[]; notes: Record<string, MoveNote> }

interface Stored { hash: string; data: Notes }

/** Stellung ohne Zugzähler + Zug – gleicher Schlüssel wie im Generator (python-chess epd()). */
export const noteKey = (fen: string, uci: string) => `${fen.split(" ").slice(0, 4).join(" ")} ${uci}`;

/** „Auf 3…Lc5 antwortest du mit 4.c3: bereitet d4 vor.“ bzw. „3…Lc5: entwickelt den Läufer.“ */
export function noteSentence(note: MoveNote, prev: MoveNote | undefined, mine: boolean): string {
  const head = mine && prev ? `Auf ${prev.san} antwortest du mit ${note.san}` : note.san;
  return note.why ? `${head}: ${note.why}.` : `${head}.`;
}

function valid(raw: unknown): Notes {
  const n = raw as Notes;
  if (!n || n.version !== 1 || !Array.isArray(n.variations) || typeof n.notes !== "object") throw new Error("Die Erklärungen sind beschädigt.");
  return n;
}

/** Erklärungen aus dem Gerät; mit Prüfwert `hash` bei Bedarf neu laden. Offline: gespeicherte Fassung oder null. */
export async function loadNotes(slug: string, hash?: string): Promise<Notes | null> {
  const stored = await getMeta<Stored>(`notes:${slug}`);
  if (hash && stored?.hash !== hash) {
    try {
      const data = valid(await getPublicJson(`notes/${slug}.json`));
      await putMeta(`notes:${slug}`, { hash, data } satisfies Stored);
      return data;
    } catch {
      return stored?.data ?? null;
    }
  }
  return stored?.data ?? null;
}
