/** Namen in der Rangliste melden (supabase/melden.sql) und Spieler auf diesem Gerät blockieren. */
import { signal } from "@preact/signals";
import { getMeta, putMeta } from "../data/db";
import { getPlayer, rpc } from "./leaderboard";
import { SUPPORT_MAIL } from "./problem";

/** Gründe wie auf dem Server (feste Liste, kein freier Text). */
export const MELDE_GRUENDE = [
  { id: "offensive", label: "Beleidigender Name" },
  { id: "impersonation", label: "Gibt sich als jemand anderes aus" },
  { id: "cheating", label: "Unmögliche Zahlen" },
  { id: "other", label: "Etwas anderes" },
] as const;
export type MeldeGrund = (typeof MELDE_GRUENDE)[number]["id"];

/** Meldet den Namen eines Spielers. Geht nur mit eigenem Ranglisten-Namen; sonst per E-Mail (`meldeMail`). */
export async function meldeName(playerId: string, grund: MeldeGrund): Promise<void> {
  const me = await getPlayer();
  if (!me) throw new Error("not_allowed");
  await rpc("lb_report_name", { p_id: me.id, p_secret: me.secret, p_player: playerId, p_reason: grund });
}

/** Fertige E-Mail an uns: für alle ohne eigenen Namen und falls das Melden in der App nicht klappt. */
export const meldeMail = (name: string) =>
  `mailto:${SUPPORT_MAIL}?subject=${encodeURIComponent("Zugzy: Name in der Rangliste melden")}&body=${encodeURIComponent(`Ich möchte diesen Namen melden: ${name}\n\nGrund: `)}`;

export interface Blockiert { id: string; name: string }
const KEY = "lbBlockiert";

/** Blockierte Spieler. Nur auf diesem Gerät (und in der Sicherung); der Server erfährt nichts davon. */
export const blockierte = signal<Blockiert[]>([]);

/** Nur brauchbare Einträge, jede Kennung einmal (auch für Sicherungen aus einer Datei). */
function sauber(v: unknown): Blockiert[] {
  if (!Array.isArray(v)) return [];
  const byId = new Map<string, Blockiert>();
  for (const x of v) if (typeof x?.id === "string" && typeof x?.name === "string" && !byId.has(x.id)) byId.set(x.id, { id: x.id, name: x.name });
  return [...byId.values()];
}

export async function ladeBlockierte(): Promise<Blockiert[]> {
  blockierte.value = sauber(await getMeta(KEY));
  return blockierte.value;
}

async function speichere(list: Blockiert[]): Promise<void> {
  await putMeta(KEY, list);
  blockierte.value = list;
}

export async function blockiere(p: Blockiert): Promise<void> {
  await speichere(sauber([...(await ladeBlockierte()), p]));
}

export async function gibFrei(id: string): Promise<void> {
  await speichere((await ladeBlockierte()).filter(b => b.id !== id));
}

/** Aus einer Sicherung dazunehmen (nichts verlieren, was hier schon blockiert ist). */
export async function restoreBlockierte(v: unknown): Promise<void> {
  const neu = sauber(v);
  if (neu.length) await speichere(sauber([...(await ladeBlockierte()), ...neu]));
}

/** Steht dieser Spieler auf der Liste? Ohne Kennung (alter Server) nie. */
export const istBlockiert = (id: string | undefined) => !!id && blockierte.value.some(b => b.id === id);
