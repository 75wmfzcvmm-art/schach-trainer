import { Chessground } from "chessground";
import type { Api } from "chessground/api";
import type { Key } from "chessground/types";
import { Chess, type Square } from "chess.js";
import { h, TYPE_LABEL } from "./dom";
import { CardSession } from "../trainer";
import type { Card } from "../types";
import type { Result } from "../db";
import type { Settings } from "../settings";

export interface TrainActions {
  finish(card: Card, result: Result, elapsedMs: number): Promise<void>;
  done(): void;
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

function dests(fen: string): Map<Key, Key[]> {
  const b = new Chess(fen);
  const m = new Map<Key, Key[]>();
  for (const mv of b.moves({ verbose: true })) {
    const list = m.get(mv.from as Key) ?? [];
    list.push(mv.to as Key);
    m.set(mv.from as Key, list);
  }
  return m;
}

function needsPromotion(fen: string, from: string, to: string): boolean {
  const p = new Chess(fen).get(from as Square);
  return p?.type === "p" && (to[1] === "8" || to[1] === "1");
}

function askPromotion(host: HTMLElement, color: "w" | "b"): Promise<string> {
  return new Promise(resolve => {
    const pick = (p: string) => () => { overlay.remove(); resolve(p); };
    const names: Record<string, string> = { q: "Dame", r: "Turm", b: "Läufer", n: "Springer" };
    const overlay = h("div", { class: "promo" }, ...["q", "r", "b", "n"].map(p =>
      h("button", { onclick: pick(p) }, (color === "w" ? { q: "♕", r: "♖", b: "♗", n: "♘" } : { q: "♛", r: "♜", b: "♝", n: "♞" })[p]! + " " + names[p])));
    host.append(overlay);
  });
}

export function renderTrain(root: HTMLElement, queue: Card[], settings: Settings, actions: TrainActions): void {
  const boardEl = h("div", { class: "board" });
  const title = h("div", { class: "title" });
  const info = h("div", { class: "info" });
  const msg = h("div", { class: "msg" });
  const timer = h("div", { class: "timer" }, h("div", { class: "bar" }));
  const counter = h("span", { class: "muted" });
  const next = h("button", { class: "start hidden" }, "Weiter");
  const wrap = h("div", { class: "boardwrap" }, boardEl);
  root.replaceChildren(h("div", { class: "trainhead" }, title, counter), info, wrap, timer, msg, next,
    h("button", { class: "link", onclick: () => actions.done() }, "Sitzung beenden"));
  let cg: Api | null = null;
  let timerId: number | undefined;
  const todo = [...queue];
  let doneCount = 0;

  const show = (fen: string, lastMove?: string) => cg!.set({
    fen, lastMove: lastMove ? [lastMove.slice(0, 2) as Key, lastMove.slice(2, 4) as Key] : undefined,
    movable: { dests: new Map(), color: undefined },
  });

  async function nextCard(): Promise<void> {
    window.clearInterval(timerId);
    next.classList.add("hidden");
    msg.textContent = "";
    msg.className = "msg";
    const card = todo.shift();
    if (!card) {
      root.replaceChildren(h("h2", {}, "Geschafft"), h("p", {}, `${doneCount} Karten geübt.`),
        h("button", { class: "start", onclick: () => actions.done() }, "Zur Übersicht"));
      return;
    }
    counter.textContent = `${doneCount + 1} / ${doneCount + 1 + todo.length}`;
    title.textContent = card.openingName;
    info.textContent = `${TYPE_LABEL[card.type]} · ${card.side === "white" ? "Weiß" : "Schwarz"} am Zug`;
    const s = new CardSession(card);
    const st = s.start();
    const orientation = card.side;
    if (!cg) cg = Chessground(boardEl, { orientation, coordinates: true, animation: { duration: 250 } });
    cg.set({ orientation, fen: st.fen, lastMove: undefined, movable: { dests: new Map(), color: undefined } });
    for (const m of st.autoMoves) { await wait(450); show(s.fen(), m); }
    let finished = false;
    const startTime = Date.now();
    if (settings.timeMode) {
      const bar = timer.firstChild as HTMLElement;
      timer.classList.remove("hidden");
      timerId = window.setInterval(() => {
        const frac = Math.min(1, (Date.now() - startTime) / (settings.timeLimitSec * 1000));
        bar.style.width = `${(1 - frac) * 100}%`;
        bar.classList.toggle("late", frac >= 1);
      }, 100);
    } else timer.classList.add("hidden");

    const end = async (result: Result, text: string, cls: string) => {
      finished = true;
      window.clearInterval(timerId);
      cg!.set({ movable: { color: undefined, dests: new Map() } });
      msg.textContent = text;
      msg.className = "msg " + cls;
      await actions.finish(card, result, s.elapsedMs());
      if (result === "wrong") todo.push(card);   // kommt in dieser Sitzung noch einmal
      else doneCount++;
      next.classList.remove("hidden");
      next.onclick = () => nextCard();
    };

    const replay = async (fen: string, rest: string[]) => {
      const b = new Chess(fen);
      show(b.fen());
      for (const m of rest) {
        await wait(800);
        b.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
        show(b.fen(), m);
      }
    };

    const enable = () => cg!.set({
      turnColor: orientation, movable: { color: orientation, free: false, dests: dests(s.fen()), showDests: true,
        events: { after: onMove } },
    });

    async function onMove(from: Key, to: Key): Promise<void> {
      if (finished) return;
      let uci = from + to;
      if (needsPromotion(s.fen(), from, to)) uci += await askPromotion(wrap, orientation === "white" ? "w" : "b");
      const before = s.fen();
      const r = s.play(uci);
      if (r.status === "illegal") { show(before); enable(); return; }
      if (r.status === "correct") {
        await wait(350);
        show(s.fen(), r.reply);
        enable();
        return;
      }
      if (r.status === "done") { show(s.fen(), uci); await end("correct", "Richtig ✓", "ok"); return; }
      if (r.status === "playable") {
        await end("playable", "Spielbar, aber nicht das Muster. So geht es:", "meh");
        await replay(before, r.rest);
        return;
      }
      await end("wrong", "Nicht ganz. Die Lösung:", "bad");
      await replay(before, r.rest);
    }

    enable();
  }

  void nextCard();
}
