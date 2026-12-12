/** Zug per Tastatur (Rechts-Todo 17): „Sf3“, „Nf3“, „exd5“, „O-O“ oder „g1f3“ in from/to übersetzen. */
import { Chess } from "chess.js";

const GERMAN: Record<string, string> = { S: "N", L: "B", T: "R", D: "Q" };

const clean = (s: string) => s.replace(/[\s+#!?x:-]/g, "").replace(/=/g, "");

export type MoveInputResult = { from: string; to: string } | { error: string };

export function parseMoveInput(text: string, fen: string, dests: Map<string, string[]>): MoveInputResult {
  const raw = text.trim();
  if (!raw) return { error: "Gib einen Zug ein, zum Beispiel Sf3 oder e2e4." };
  const allowed = (from: string, to: string) => (dests.get(from) ?? []).includes(to);

  const uci = raw.toLowerCase().replace(/[\s-]/g, "").match(/^([a-h][1-8])([a-h][1-8])[qrbn]?$/);
  if (uci) return allowed(uci[1], uci[2]) ? { from: uci[1], to: uci[2] } : { error: `${raw} ist hier nicht möglich.` };

  let san = raw.replace(/0/g, "O");
  if (/^[SLTDK]/.test(san)) san = GERMAN[san[0]] ? GERMAN[san[0]] + san.slice(1) : san;
  san = san.replace(/([a-h][18])=?([SLTDQRBN])$/i, (_, sq: string, p: string) => `${sq}=${GERMAN[p.toUpperCase()] ?? p.toUpperCase()}`);
  const want = clean(san).toLowerCase();
  let moves: { from: string; to: string; san: string }[] = [];
  try { moves = new Chess(fen).moves({ verbose: true }); } catch { return { error: "Die Stellung lässt sich nicht lesen." }; }
  const hits = moves.filter(m => clean(m.san).toLowerCase() === want && allowed(m.from, m.to));
  if (hits.length === 1) return { from: hits[0].from, to: hits[0].to };
  // Umwandlung ohne Figur („e8“) → Dame
  const promo = moves.filter(m => clean(m.san).toLowerCase() === `${want}q` && allowed(m.from, m.to));
  if (promo.length === 1) return { from: promo[0].from, to: promo[0].to };
  return { error: `${raw} ist hier nicht möglich.` };
}
