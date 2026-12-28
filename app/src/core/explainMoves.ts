import { Chess } from "chess.js";

const DE_PIECE: Record<string, string> = { K: "K", D: "Q", T: "R", L: "B", S: "N" };
const MOVE = /^(?:\d+\s*(?:\.{1,3}|…))?(O-O-O|O-O|0-0-0|0-0|[KDTLSQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[DTLSQRBN])?)[+#?!]*$/;
/** Nach diesen Wörtern ist ein bloßes Feld („Springer e4“) ein Ort, kein Zug. */
const SQUARE_WORDS = new Set(["könig", "dame", "turm", "läufer", "springer", "bauer", "bauern", "auf", "nach", "feld", "felder", "über", "von"]);

const toSan = (m: string) => m.replace(/0/g, "O").replace(/^[DTLS]/, p => DE_PIECE[p]).replace(/=([DTLS])/, (_, p) => `=${DE_PIECE[p]}`);

/** Züge, die ein Erklärtext nennt, als UCI – ab `fen` der Reihe nach, nur legale. */
export function movesInText(fen: string, text: string): string[] {
  let chess: Chess;
  try { chess = new Chess(fen); } catch { return []; }
  const words = text.split(/\s+/);
  const out: string[] = [];
  words.forEach((raw, i) => {
    const w = raw.replace(/^[(„"]+|[,.:;)"“]+$/g, "");
    const m = MOVE.exec(w);
    if (!m) return;
    const bare = /^[a-h][1-8]$/.test(w);
    if (bare && SQUARE_WORDS.has((words[i - 1] ?? "").toLowerCase().replace(/[^a-zäöü]/g, ""))) return;
    try {
      const mv = chess.move(toSan(m[1]));
      out.push(mv.from + mv.to + (mv.promotion ?? ""));
    } catch { /* nicht legal hier: Feldname oder andere Stellung */ }
  });
  return out;
}

/** Felder, die der Text als Ort nennt („den Springer e4“, „auf f7“) – zum Markieren auf dem Brett. */
export function squaresInText(text: string): string[] {
  const words = text.split(/\s+/);
  const out: string[] = [];
  words.forEach((raw, i) => {
    const w = raw.replace(/^[(„"]+|[,.:;)"“!?]+$/g, "");
    if (/^[a-h][1-8]$/.test(w) && SQUARE_WORDS.has((words[i - 1] ?? "").toLowerCase().replace(/[^a-zäöü]/g, "")) && !out.includes(w)) out.push(w);
  });
  return out;
}

/**
 * Züge mit Nummer („9…d4“, „10.Ld2“), wenn sie ab `fen` genau nacheinander gespielt werden können – sonst leer.
 * Frühere Züge (vor der Stellung) zählen nicht mit.
 */
export function numberedMoves(fen: string, text: string): string[] {
  const f = fen.split(" ");
  const now = 2 * Number(f[5]) + (f[1] === "b" ? 1 : 0);
  const found = [...text.matchAll(/(\d+)(\.{3}|…|\.)([KDTLSa-h0][^\s,;:)“"]*)/g)]
    .map(m => ({ ply: 2 * Number(m[1]) + (m[2] === "." ? 0 : 1), san: m[3] })).filter(m => m.ply >= now);
  if (!found.length || found.some((m, i) => m.ply !== now + i)) return [];
  const moves = movesInText(fen, found.map(m => m.san).join(" "));
  return moves.length === found.length ? moves : [];
}
