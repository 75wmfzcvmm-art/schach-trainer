import { Chessground } from "chessground";
import type { Api } from "chessground/api";
import type { Key } from "chessground/types";
import { Chess, type Square } from "chess.js";
import { h, TYPE_LABEL } from "./dom";
import { CardSession } from "../trainer";
import { describeThreat, formatHistory, progressLabel, isLegacyCard, mistakeNote, introDelay } from "../analysis";
import { engine } from "../engine";
import type { Card } from "../types";
import type { Result } from "../db";
import type { Settings } from "../settings";

export interface TrainActions {
  finish(card: Card, result: Result, elapsedMs: number): Promise<void>;
  done(): void;
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export function dests(fen: string): Map<Key, Key[]> {
  const m = new Map<Key, Key[]>();
  for (const mv of new Chess(fen).moves({ verbose: true })) {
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
    const icons = color === "w" ? { q: "♕", r: "♖", b: "♗", n: "♘" } : { q: "♛", r: "♜", b: "♝", n: "♞" };
    const overlay = h("div", { class: "promo" }, ...(["q", "r", "b", "n"] as const).map(p =>
      h("button", { onclick: pick(p) }, `${icons[p]} ${names[p]}`)));
    host.append(overlay);
  });
}

const after = (fen: string, uci: string) => {
  const b = new Chess(fen);
  b.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return b.fen();
};

export function renderTrain(root: HTMLElement, queue: Card[], settings: Settings, actions: TrainActions): void {
  const bar = h("div", { class: "progress" }, h("div", { class: "fill" }));
  const progressText = h("span", { class: "muted" });
  const title = h("div", { class: "title" });
  const info = h("div", { class: "info" });
  const path = h("div", { class: "path" });
  const boardEl = h("div", { class: "board" });
  const wrap = h("div", { class: "boardwrap" }, boardEl);
  const timer = h("div", { class: "timer hidden" }, h("div", { class: "bar" }));
  const msg = h("div", { class: "msg" });
  const detail = h("div", { class: "detail" });
  const buttons = h("div", { class: "buttons" });
  root.replaceChildren(h("div", { class: "trainhead" }, bar, progressText), title, info, path, wrap, timer, msg, detail, buttons,
    h("button", { class: "link", onclick: () => actions.done() }, "Sitzung beenden"));

  let cg: Api | null = null;
  let timerId: number | undefined;
  const todo = [...queue];
  const total = queue.length;
  let doneCount = 0;

  const show = (fen: string, lastMove?: string) => cg!.set({
    fen, lastMove: lastMove ? [lastMove.slice(0, 2) as Key, lastMove.slice(2, 4) as Key] : undefined,
    movable: { dests: new Map(), color: undefined },
  });
  const setProgress = () => {
    const p = progressLabel(doneCount, total);
    progressText.textContent = p.text;
    (bar.firstChild as HTMLElement).style.width = `${p.percent}%`;
  };
  const button = (label: string, onclick: () => void, cls = "start") => h("button", { class: cls, onclick }, label);

  async function nextCard(): Promise<void> {
    window.clearInterval(timerId);
    msg.textContent = ""; msg.className = "msg";
    detail.replaceChildren(); buttons.replaceChildren();
    setProgress();
    const card = todo.shift();
    if (!card) {
      root.replaceChildren(h("h2", {}, "Geschafft"), h("p", {}, `${doneCount} Karten geübt.`),
        button("Zur Übersicht", () => actions.done()));
      return;
    }
    const s = new CardSession(card);
    const st = s.start();
    const orientation = card.side;
    title.textContent = card.variation || card.openingName;
    info.textContent = `${TYPE_LABEL[card.type]} · ${card.side === "white" ? "Weiß" : "Schwarz"} am Zug`;
    const startFen = card.history?.length ? new Chess().fen() : card.fen;
    const shown = [...(card.history ?? []), ...st.autoMoves];
    path.replaceChildren(
      card.type === "line" ? "Ab Zug 1 – spiel deine Eröffnung." : formatHistory(shown, card.history?.length ? undefined : card.fen),
      card.history?.length ? h("button", { class: "small", onclick: () => replayPath() }, "Nochmal ansehen") : "",
      card.gameUrl ? h("a", { href: card.gameUrl, target: "_blank", rel: "noopener" }, " Partie ↗") : "",
      card.mistake ? h("div", { class: "mistake-note" }, mistakeNote(card),
        ...card.mistake.games.slice(0, 5).map((u, i) => h("a", { href: u, target: "_blank", rel: "noopener" }, ` Partie ${i + 1} ↗`))) : "",
      isLegacyCard(card) ? h("div", { class: "legacy" }, "Alte Karte – ohne Zugfolge und Variante. Karten mit dem neuen Generator neu erzeugen und importieren.") : "",
    );
    if (!cg) cg = Chessground(boardEl, { orientation, coordinates: true, animation: { duration: 250 } });
    cg.set({ orientation, fen: card.history?.length ? startFen : st.fen, lastMove: undefined, drawable: { autoShapes: [] }, movable: { dests: new Map(), color: undefined } });
    if (card.history?.length) {
      // Von der Grundstellung aus vorspielen, wie die Stellung entsteht.
      let skip = false;
      msg.textContent = "So entsteht die Stellung …";
      buttons.replaceChildren(button("Überspringen", () => { skip = true; }, "small"));
      const b = new Chess(startFen);
      const delay = introDelay(shown.length);
      for (const m of shown) {
        if (!skip) await wait(delay);
        b.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
        if (!skip) show(b.fen(), m);
      }
      show(s.fen(), shown.at(-1));
      buttons.replaceChildren();
      msg.textContent = "";
    } else {
      for (const m of st.autoMoves) { await wait(450); show(s.fen(), m); }
    }

    let finished = false;
    const startTime = Date.now();
    if (settings.timeMode) {
      const tb = timer.firstChild as HTMLElement;
      timer.classList.remove("hidden");
      timerId = window.setInterval(() => {
        const frac = Math.min(1, (Date.now() - startTime) / (settings.timeLimitSec * 1000));
        tb.style.width = `${(1 - frac) * 100}%`;
        tb.classList.toggle("late", frac >= 1);
      }, 100);
    } else timer.classList.add("hidden");

    async function replayPath(): Promise<void> {
      if (finished) return;
      cg!.set({ movable: { color: undefined, dests: new Map() } });
      const b = new Chess(startFen);
      show(b.fen());
      for (const m of shown) { await wait(350); b.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); show(b.fen(), m); }
      enable();
    }

    const enable = () => cg!.set({
      turnColor: orientation, movable: { color: orientation, free: false, dests: dests(s.fen()), showDests: true, events: { after: onMove } },
    });

    const replay = async (fen: string, rest: string[]) => {
      cg!.set({ drawable: { autoShapes: [] } });
      const b = new Chess(fen);
      show(b.fen());
      for (const m of rest) { await wait(800); b.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); show(b.fen(), m); }
    };

    const nextButton = () => button("Weiter", () => nextCard());

    async function grade(result: Result): Promise<void> {
      finished = true;
      window.clearInterval(timerId);
      cg!.set({ movable: { color: undefined, dests: new Map() } });
      await actions.finish(card!, result, s.elapsedMs());
      if (result === "wrong") todo.push(card!); else doneCount++;
      setProgress();
    }

    async function explainThreat(fenAfterWrong: string): Promise<void> {
      detail.textContent = "Stockfish prüft, was der Gegner jetzt droht …";
      try {
        const r = await engine.analyse(fenAfterWrong, 12);
        if (!r.best) { detail.textContent = ""; return; }
        const t = describeThreat(fenAfterWrong, r);
        cg!.set({ drawable: { autoShapes: [{ orig: t.arrow[0] as Key, dest: t.arrow[1] as Key, brush: "red" }] } });
        detail.textContent = t.text;
      } catch {
        detail.textContent = "Analyse nicht verfügbar.";
      }
    }

    function practice(): void {
      buttons.replaceChildren();
      detail.textContent = "Spiel die Lösung jetzt selbst nach.";
      msg.textContent = ""; msg.className = "msg";
      const p = new CardSession(card!);
      const ps = p.start();
      cg!.set({ fen: ps.fen, lastMove: undefined, drawable: { autoShapes: [] } });
      (async () => {
        for (const m of ps.autoMoves) { await wait(300); show(p.fen(), m); }
        const go = () => cg!.set({ turnColor: orientation, movable: { color: orientation, free: false, dests: dests(p.fen()), showDests: true,
          events: { after: async (from: Key, to: Key) => {
            let uci = from + to;
            if (needsPromotion(p.fen(), from, to)) uci += await askPromotion(wrap, orientation === "white" ? "w" : "b");
            const before = p.fen();
            const r = p.play(uci);
            if (r.status === "correct") { await wait(300); show(p.fen(), r.reply); go(); return; }
            if (r.status === "done") { show(p.fen(), uci); msg.textContent = "Sitzt ✓"; msg.className = "msg ok"; detail.textContent = ""; buttons.replaceChildren(nextButton()); return; }
            msg.textContent = "Nicht dieser Zug – nochmal."; msg.className = "msg bad";
            show(before); go();
          } } } });
        go();
      })();
    }

    async function onMove(from: Key, to: Key): Promise<void> {
      if (finished) return;
      let uci = from + to;
      if (needsPromotion(s.fen(), from, to)) uci += await askPromotion(wrap, orientation === "white" ? "w" : "b");
      const before = s.fen();
      const r = s.play(uci);
      if (r.status === "illegal") { show(before); enable(); return; }
      if (r.status === "correct") { await wait(350); show(s.fen(), r.reply); enable(); return; }
      if (r.status === "done") {
        show(s.fen(), uci);
        msg.textContent = "Richtig ✓"; msg.className = "msg ok";
        await grade("correct");
        buttons.replaceChildren(nextButton());
        return;
      }
      if (r.status === "playable") {
        msg.textContent = "Spielbar, aber nicht das Muster."; msg.className = "msg meh";
        await grade("playable");
        await replay(before, r.rest);
        buttons.replaceChildren(nextButton());
        return;
      }
      msg.textContent = "Nicht ganz."; msg.className = "msg bad";
      const wrongFen = after(before, uci);
      show(wrongFen, uci);
      await grade("wrong");
      await explainThreat(wrongFen);
      buttons.replaceChildren(
        button("Lösung zeigen", async () => {
          buttons.replaceChildren();
          await replay(before, r.rest);
          buttons.replaceChildren(button("Selbst nachspielen", practice), nextButton());
        }),
      );
    }

    enable();
  }

  void nextCard();
}
