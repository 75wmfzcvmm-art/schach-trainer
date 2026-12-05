import { Chessground } from "chessground";
import { Chess } from "chess.js";
import type { Api } from "chessground/api";
import type { Key } from "chessground/types";
import { h } from "./dom";
import { dests } from "./train";
import type { Analyzer } from "../analysis";
import { de } from "../analysis";
import type { GameRecord } from "../chesscom";
import { VERDICT_LABEL, type Verdict } from "../classify";
import { buildMistakeCards, cardFromMistake, type OpeningRef } from "../mistakes";
import { bookFenSet, reviewGame, type GameReview, type MoveReview } from "../review";
import type { Settings } from "../settings";
import type { Card } from "../types";

export interface AnalyseDeps {
  settings(): Promise<Settings>;
  saveUser(user: string): Promise<void>;
  fetchGames(user: string, n: number, excludeBullet: boolean): Promise<GameRecord[]>;
  getMeta<T>(key: string): Promise<T | undefined>;
  putMeta(key: string, v: unknown): Promise<void>;
  putCards(cards: Card[]): Promise<void>;
  openings(): Promise<OpeningRef[]>;
  engine: Analyzer;
}

const BAD: Verdict[] = ["mistake", "blunder", "miss"];
const RESULT_SYM = { win: "✅", loss: "❌", draw: "½" } as const;
const pct = (x: number) => x.toFixed(1).replace(".", ",") + " %";

function bar(): { el: HTMLElement; set(done: number, total: number): void } {
  const fill = h("div", { class: "fill" });
  const label = h("span", { class: "muted" });
  return {
    el: h("div", { class: "trainhead" }, h("div", { class: "progress" }, fill), label),
    set(done, total) { fill.style.width = `${total ? Math.round((done / total) * 100) : 0}%`; label.textContent = `${done} / ${total}`; },
  };
}

export async function renderAnalyse(root: HTMLElement, deps: AnalyseDeps): Promise<void> {
  const s = await deps.settings();
  if (!s.chesscomUser) return askUser(root, deps);
  return gameList(root, deps, s);
}

function askUser(root: HTMLElement, deps: AnalyseDeps): void {
  const input = h("input", { type: "text", placeholder: "chess.com-Name", autocapitalize: "off", autocorrect: "off", spellcheck: false });
  root.replaceChildren(
    h("h2", {}, "Analyse"),
    h("p", {}, "Gib deinen chess.com-Namen ein. Es ist kein Login nötig – die App liest nur deine öffentlichen Partien."),
    h("label", {}, h("span", {}, "chess.com-Name"), input),
    h("button", { class: "start", onclick: async () => {
      const u = input.value.trim().toLowerCase();
      if (!u) return;
      await deps.saveUser(u);
      await renderAnalyse(root, deps);
    } }, "Speichern"),
  );
}

async function gameList(root: HTMLElement, deps: AnalyseDeps, s: Settings): Promise<void> {
  const key = `games:${s.chesscomUser}`;
  let games = (await deps.getMeta<GameRecord[]>(key)) ?? [];
  const msg = h("p", { class: "msg" });
  const list = h("div", { class: "games" });
  const progress = bar();
  progress.el.classList.add("hidden");

  const drawList = () => list.replaceChildren(...games.map(g => h("button", { class: "game", onclick: () => void openGame(root, deps, s, g, () => gameList(root, deps, s)) },
    h("span", {}, `${RESULT_SYM[g.result]} ${g.userColor === "white" ? "⚪" : "⚫"} ${g.opponent}`),
    h("span", { class: "muted" }, `${new Date(g.endTime * 1000).toLocaleDateString("de-DE")} · ${g.timeClass}`))));

  let busy = false;
  let abort: AbortController | null = null;
  const stopBtn = h("button", { class: "small hidden", onclick: () => abort?.abort() }, "Stopp");

  const load = async () => {
    if (busy) return;
    busy = true;
    msg.className = "msg"; msg.textContent = "Lade Partien von chess.com …";
    try {
      games = await deps.fetchGames(s.chesscomUser, s.gameCount, s.excludeBullet);
      await deps.putMeta(key, games);
      msg.textContent = `${games.length} Partien geladen.`;
      drawList();
    } catch (e) {
      msg.className = "msg bad"; msg.textContent = (e as Error).message;
    } finally {
      busy = false;
    }
  };

  const findMistakes = async () => {
    if (busy) return;
    if (!games.length) { msg.textContent = "Erst Partien laden."; return; }
    busy = true;
    abort = new AbortController();
    stopBtn.classList.remove("hidden");
    msg.className = "msg"; msg.textContent = "Suche wiederholte Fehler … (gefundene Karten werden sofort gespeichert)";
    progress.el.classList.remove("hidden");
    try {
      const openings = await deps.openings();
      const cards = await buildMistakeCards(games, deps.engine, openings, (d, t) => progress.set(d, t),
        { signal: abort.signal, bookFens: bookFenSet(openings), onCard: c => deps.putCards([c]) });
      msg.className = "msg ok";
      if (abort.signal.aborted) msg.textContent = `Gestoppt – ${cards.length} Karten bis hierhin gespeichert.`;
      else msg.textContent = cards.length
        ? `${cards.length} ${cards.length === 1 ? "wiederholter Fehler" : "wiederholte Fehler"} in ${games.length} Partien gefunden – als Karten „Meine Fehler“ gespeichert.`
        : `Keine wiederholten Fehler in ${games.length} Partien gefunden.`;
    } catch (e) {
      msg.className = "msg bad"; msg.textContent = (e as Error).message;
    } finally {
      progress.el.classList.add("hidden");
      stopBtn.classList.add("hidden");
      busy = false;
    }
  };

  root.replaceChildren(
    h("h2", {}, "Analyse"),
    h("p", { class: "muted" }, `chess.com: ${s.chesscomUser} · letzte ${s.gameCount} Partien `,
      h("button", { class: "small", onclick: async () => { await deps.saveUser(""); await renderAnalyse(root, deps); } }, "ändern")),
    h("div", { class: "buttons" },
      h("button", { class: "start", onclick: () => void load() }, "Partien laden"),
      h("button", { class: "small", onclick: () => void findMistakes() }, "Wiederholte Fehler suchen"), stopBtn),
    progress.el, msg, list,
  );
  drawList();
}

function evalText(m: MoveReview, whitePov: number): string {
  const e = m.evalAfter;
  if (e.mate !== null) return `Matt in ${Math.abs(e.mate)}`;
  const cpWhite = (e.cp ?? 0) * (m.mover === "white" ? 1 : -1);
  return (cpWhite >= 0 ? "+" : "−") + Math.abs(cpWhite / 100).toFixed(1).replace(".", ",") + ` (${Math.round(whitePov * 100)} % Weiß)`;
}

async function openGame(root: HTMLElement, deps: AnalyseDeps, s: Settings, g: GameRecord, back: () => void): Promise<void> {
  const progress = bar();
  root.replaceChildren(h("h2", {}, `gegen ${g.opponent}`), h("p", { class: "muted" }, "Stockfish analysiert die Partie …"), progress.el);
  const rkey = `review:${g.url}`;
  let review = await deps.getMeta<GameReview>(rkey);
  let openings: OpeningRef[] = [];
  try {
    openings = await deps.openings();
    if (!review) {
      review = await reviewGame(g.pgn, deps.engine, bookFenSet(openings), (d, t) => progress.set(d, t));
      if (review.moves.length) await deps.putMeta(rkey, review);
    }
  } catch (e) {
    root.append(h("p", { class: "msg bad" }, (e as Error).message), h("button", { class: "small", onclick: back }, "Zurück"));
    return;
  }
  const moves = review!.moves;
  const me = g.userColor;
  let cursor = 0; // Anzahl gespielter Züge auf dem Brett

  const evalFill = h("div", { class: "evalfill" });
  const boardEl = h("div", { class: "board" });
  const info = h("div", { class: "info" });
  const msg = h("p", { class: "msg" });
  const actions = h("div", { class: "buttons" });
  const list = h("div", { class: "movelist" });
  let cg: Api | null = null;

  const counts = (color: "white" | "black") => {
    const c = new Map<Verdict, number>();
    for (const m of moves) if (m.mover === color) c.set(m.verdict, (c.get(m.verdict) ?? 0) + 1);
    return (Object.keys(VERDICT_LABEL) as Verdict[]).filter(v => c.has(v)).map(v => `${VERDICT_LABEL[v].sym} ${c.get(v)}`).join("  ");
  };
  const acc = review!.accuracy;
  const chesscomAcc = g.accuracies ? ` · chess.com: ${pct(g.accuracies[me])}` : "";

  const moveNo = (m: MoveReview) => `${Math.ceil(m.ply / 2)}${m.mover === "white" ? "." : "…"}`;

  function show(): void {
    const m = moves[cursor - 1];
    const fen = m ? afterFen(m) : (moves[0]?.fenBefore ?? "start");
    cg!.set({ fen, lastMove: m ? [m.uci.slice(0, 2) as Key, m.uci.slice(2, 4) as Key] : undefined,
      drawable: { autoShapes: [] }, movable: { color: undefined, dests: new Map() } });
    const white = m ? (m.mover === "white" ? m.winAfter : 1 - m.winAfter) : 0.5;
    evalFill.style.height = `${Math.round(white * 100)}%`;
    list.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i === cursor - 1));
    msg.className = "msg"; msg.textContent = "";
    actions.replaceChildren();
    if (!m) { info.textContent = "Grundstellung"; return; }
    const v = VERDICT_LABEL[m.verdict];
    info.textContent = `${moveNo(m)}${de(m.san)} ${v.sym} ${v.de} · ${evalText(m, white)}`;
    if (m.uci !== m.best && m.verdict !== "book") info.textContent += ` · Besser: ${de(m.bestSan)}`;
    if (m.mover === me && BAD.includes(m.verdict)) {
      actions.append(
        h("button", { class: "small", onclick: () => retry(m) }, "Nochmal versuchen"),
        h("button", { class: "small", onclick: () => void save(m) }, "Als Karte speichern"));
    }
  }

  function afterFen(m: MoveReview): string {
    const next = moves[m.ply];
    if (next) return next.fenBefore;
    // letzter Zug: Stellung danach selbst berechnen
    return applyUci(m.fenBefore, m.uci);
  }

  function showBest(): void {
    const m = moves[cursor - 1];
    if (!m) return;
    cg!.set({ fen: m.fenBefore, lastMove: undefined,
      drawable: { autoShapes: [{ orig: m.best.slice(0, 2) as Key, dest: m.best.slice(2, 4) as Key, brush: "green" }] } });
    msg.className = "msg ok"; msg.textContent = `Bester Zug: ${de(m.bestSan)}`;
  }

  function retry(m: MoveReview): void {
    const color = m.mover;
    cg!.set({ fen: m.fenBefore, lastMove: undefined, turnColor: color, drawable: { autoShapes: [] },
      movable: { color, free: false, dests: dests(m.fenBefore), showDests: true, events: { after: (from: Key, to: Key) => {
        const uci = from + to;
        if (m.best.startsWith(uci)) {
          msg.className = "msg ok"; msg.textContent = "Richtig ✓";
          cg!.set({ movable: { color: undefined, dests: new Map() } });
        } else {
          msg.className = "msg bad"; msg.textContent = "Nicht der beste Zug – nochmal.";
          setTimeout(() => retry(m), 700);
        }
      } } } });
    msg.className = "msg"; msg.textContent = "Finde den besseren Zug.";
  }

  async function save(m: MoveReview): Promise<void> {
    msg.className = "msg"; msg.textContent = "Erstelle Karte …";
    const history = moves.slice(0, m.ply - 1).map(x => x.uci);
    const card = await cardFromMistake(m.fenBefore, history, m.mover,
      [{ uci: m.uci, san: de(m.san), count: 1 }], [g.url], deps.engine, openings, undefined, [m.uci]);
    await deps.putCards([card]);
    msg.className = "msg ok"; msg.textContent = "Als Karte „Meine Fehler“ gespeichert ✓";
  }

  const go = (n: number) => { cursor = Math.max(0, Math.min(moves.length, n)); show(); };
  const nextMistake = () => {
    const i = moves.findIndex((m, k) => k >= cursor && m.mover === me && BAD.includes(m.verdict));
    if (i < 0) { msg.className = "msg"; msg.textContent = "Keine weiteren Fehler."; return; }
    go(i + 1);
  };

  list.append(...moves.map((m, i) => h("button", { class: `mv v-${m.verdict}`, onclick: () => go(i + 1) },
    `${m.mover === "white" ? moveNo(m) : ""}${de(m.san)}${["book", "best", "excellent", "good"].includes(m.verdict) ? "" : " " + VERDICT_LABEL[m.verdict].sym}`)));

  root.replaceChildren(
    h("div", { class: "trainhead" }, h("button", { class: "small", onclick: back }, "◀ Partien"),
      h("a", { href: g.url, target: "_blank", rel: "noopener" }, "auf chess.com ↗")),
    h("div", { class: "title" }, `${g.white} – ${g.black}`),
    h("p", { class: "muted" }, `Genauigkeit: Du ${pct(acc[me])} · Gegner ${pct(acc[me === "white" ? "black" : "white"])}${chesscomAcc}`),
    h("p", { class: "muted" }, `Du: ${counts(me)}`),
    h("div", { class: "analysewrap" }, h("div", { class: "evalbar" }, evalFill), h("div", { class: "boardwrap" }, boardEl)),
    info,
    h("div", { class: "buttons nav" },
      h("button", { class: "small", onclick: () => go(cursor - 1) }, "◀"),
      h("button", { class: "small", onclick: () => go(cursor + 1) }, "▶"),
      h("button", { class: "small", onclick: nextMistake }, "Nächster Fehler"),
      h("button", { class: "small", onclick: showBest }, "Bester Zug")),
    msg, actions, list,
    h("p", { class: "muted small" }, "Bewertung angelehnt an chess.com (Stockfish im Browser, Tiefe 12)."),
  );
  cg = Chessground(boardEl, { orientation: me, coordinates: true, viewOnly: false, animation: { duration: 200 },
    movable: { color: undefined, dests: new Map() } });
  show();
}

function applyUci(fen: string, uci: string): string {
  const b = new Chess(fen);
  b.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return b.fen();
}
