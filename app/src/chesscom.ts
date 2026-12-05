/** Abruf eigener Partien über die öffentliche chess.com-API (nur lesend, kein Login). */

export const CHESSCOM_BASE = "https://api.chess.com/pub";

export interface GameRecord {
  url: string;
  pgn: string;
  endTime: number;
  timeClass: string;
  white: string;
  black: string;
  userColor: "white" | "black";
  result: "win" | "loss" | "draw";
  opponent: string;
  accuracies?: { white: number; black: number };
}

interface ApiPlayer { username: string; result: string }
interface ApiGame {
  url: string; pgn?: string; end_time: number; time_class: string; rules: string;
  white: ApiPlayer; black: ApiPlayer; accuracies?: { white: number; black: number };
}

const DRAWS = new Set(["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"]);

export const normalizeUser = (name: string) => name.trim().toLowerCase();

/** true, wenn der PGN-Text nach den Kopfzeilen mindestens einen Zug enthält. */
function hasMoves(pgn: string): boolean {
  const body = pgn.replace(/^\[.*\]\s*$/gm, "").replace(/\{[^}]*\}/g, "");
  return /\d+\.\s*[a-hNBRQKO]/.test(body);
}

function toRecord(g: ApiGame, user: string): GameRecord | null {
  const isWhite = normalizeUser(g.white.username) === user;
  const isBlack = normalizeUser(g.black.username) === user;
  if (!isWhite && !isBlack) return null;
  const me = isWhite ? g.white : g.black;
  const result = me.result === "win" ? "win" : DRAWS.has(me.result) ? "draw" : "loss";
  return {
    url: g.url, pgn: g.pgn ?? "", endTime: g.end_time, timeClass: g.time_class,
    white: g.white.username, black: g.black.username,
    userColor: isWhite ? "white" : "black", result,
    opponent: isWhite ? g.black.username : g.white.username,
    ...(g.accuracies ? { accuracies: g.accuracies } : {}),
  };
}

async function getJson<T>(url: string, fetchFn: typeof fetch): Promise<T> {
  let res: Response;
  try {
    res = await fetchFn(url);
  } catch {
    throw new Error("Keine Verbindung zu chess.com – bist du online?");
  }
  if (res.status === 404) throw new Error("Spieler nicht gefunden – stimmt der chess.com-Name?");
  if (!res.ok) throw new Error(`chess.com antwortet mit Fehler ${res.status} – später nochmal versuchen.`);
  return res.json() as Promise<T>;
}

/** Holt die letzten `n` Standard-Partien, neueste zuerst. Anfragen laufen strikt nacheinander. */
export async function fetchRecentGames(
  name: string, n: number,
  opts: { excludeBullet: boolean; fetchFn?: typeof fetch; base?: string },
): Promise<GameRecord[]> {
  const user = normalizeUser(name);
  const fetchFn = opts.fetchFn ?? fetch.bind(globalThis);
  const base = opts.base ?? CHESSCOM_BASE;
  const { archives } = await getJson<{ archives: string[] }>(`${base}/player/${encodeURIComponent(user)}/games/archives`, fetchFn);
  const out: GameRecord[] = [];
  for (const month of [...(archives ?? [])].reverse()) {
    if (out.length >= n) break;
    const { games } = await getJson<{ games: ApiGame[] }>(month, fetchFn);
    const recs = (games ?? [])
      .filter(g => g.rules === "chess" && hasMoves(g.pgn ?? ""))
      .filter(g => !(opts.excludeBullet && g.time_class === "bullet"))
      .map(g => toRecord(g, user))
      .filter((g): g is GameRecord => g !== null)
      .sort((a, b) => b.endTime - a.endTime);
    out.push(...recs);
  }
  return out.slice(0, n);
}
