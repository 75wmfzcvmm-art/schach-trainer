import { Chessground } from "chessground";
import { BoardCoords } from "./BoardCoords";
import { skinImage } from "../skinArt";
import type { Api } from "chessground/api";
import type { Key } from "chessground/types";
import { useEffect, useMemo, useRef } from "preact/hooks";
import type { Side } from "../../core/types";
import { Badge, type BadgeKind } from "./Badge";

export interface BoardProps {
  fen: string;
  orientation: Side;
  /** Wer ziehen darf und wohin; null = Brett gesperrt. */
  movable: { color: Side; dests: Map<string, string[]> } | null;
  lastMove?: [string, string];
  arrows?: { from: string; to: string; color: "red" | "green" | "blue" }[];
  badge?: { square: string; kind: BadgeKind } | null;
  check?: boolean;
  onMove?: (from: string, to: string) => void;
  /** Gleitdauer der Figuren (Einstellung „Zuggeschwindigkeit“). */
  animationMs?: number;
  /** Nur ansehen (z. B. Variantenansicht): keine Bedienung, die Seite lässt sich über dem Brett scrollen. */
  viewOnly?: boolean;
  /** Unmerkliche Hilfe: diese Felder einen Hauch dunkler (z. B. die Figur, die ziehen soll). */
  hint?: string[];
  /** Figuren-Skins: diese Felder zeigen die verkleidete Figur statt der normalen. */
  marks?: { square: string; skin: string }[];
}

const BRUSH = { red: "red", green: "green", blue: "blue" } as const;
/** Kurz und knackig wie bei großen Schach-Apps. */
export const ANIMATION_MS = 280;

/** Position eines Feldes in Prozent (für Abzeichen und Zielfeld-Markierung). */
function squarePercent(square: string, orientation: Side) {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const col = orientation === "white" ? file : 7 - file;
  const row = orientation === "white" ? 7 - rank : rank;
  return { col: col * 12.5, row: row * 12.5 };
}

function badgeStyle(square: string, orientation: Side) {
  const { col, row } = squarePercent(square, orientation);
  return { left: `calc(${col + 12.5}% - 15px)`, top: `calc(${row}% - 9px)` };
}

const destsKey = (m: Map<string, string[]> | undefined) => (m ? [...m].map(([k, v]) => `${k}:${v.join(",")}`).join(" ") : "");

export function Board({ fen, orientation, movable, lastMove, arrows = [], badge, check, onMove, animationMs, viewOnly = false, hint = [], marks = [] }: BoardProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const hover = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;

  useEffect(() => {
    api.current = Chessground(el.current!, {
      coordinates: false,
      animation: { enabled: true, duration: ANIMATION_MS },
      highlight: { lastMove: true, check: true },
      premovable: { enabled: false },
      draggable: { enabled: true, showGhost: true },
      drawable: { enabled: false, visible: true },
      blockTouchScroll: !viewOnly,
      viewOnly,
      movable: { free: false, showDests: true, events: { after: (o, d) => moveRef.current?.(o, d) } },
    });
    return () => api.current?.destroy();
  }, []);

  useEffect(() => {
    if (animationMs) api.current?.set({ animation: { enabled: true, duration: animationMs } });
  }, [animationMs]);

  const turn: Side = fen.split(" ")[1] === "b" ? "black" : "white";
  const moveColor = movable?.color;
  const moveDests = destsKey(movable?.dests);
  const movableConfig = useMemo(
    () => movable ? { color: movable.color, dests: movable.dests as Map<Key, Key[]> } : { color: undefined, dests: new Map<Key, Key[]>() },
    [moveColor, moveDests],
  );

  // Stellung nur bei echter Änderung setzen – sonst würden laufende Animationen und Züge abgebrochen.
  const setPosition = () => api.current?.set({
    fen, orientation, turnColor: turn, check: check ? turn : false,
    lastMove: lastMove as Key[] | undefined, movable: movableConfig,
  });
  useEffect(setPosition, [fen, orientation, lastMove?.[0], lastMove?.[1], check]);
  // Hat chessground einen Zug ausgeführt, den die App nicht übernimmt (z. B. falsch beim Nachspielen),
  // weicht das Brett von der Vorgabe ab: dann zurücksetzen. Während Animation/Ziehen stimmt die Stellung überein.
  useEffect(() => {
    const shown = api.current?.getFen?.();
    if (shown !== undefined && shown !== fen.split(" ")[0]) setPosition();
  });

  // Figuren-Skins: chessground zeichnet die Figuren selbst; die verkleideten bekommen ihr eigenes Bild.
  // Nach jedem Zeichnen (auch nach Animationen und neu angelegten Figuren) neu zuordnen.
  const marksKey = marks.map(m => `${m.square}:${m.skin}`).join(" ");
  useEffect(() => {
    const bySquare = new Map(marks.map(m => [m.square, m.skin]));
    const apply = () => {
      for (const p of el.current?.querySelectorAll<HTMLElement & { cgKey?: string }>("piece") ?? []) {
        if (p.classList.contains("ghost")) continue;
        const skin = p.cgKey ? bySquare.get(p.cgKey) : undefined;
        const color = p.classList.contains("black") ? "black" : "white";
        const img = skin ? skinImage(skin, color) : null;
        if (img) {
          if (p.dataset.skin !== skin) { p.dataset.skin = skin; p.style.backgroundImage = `url("${img}")`; }
        } else if (p.dataset.skin) { delete p.dataset.skin; p.style.backgroundImage = ""; }
      }
    };
    apply();
    const raf = requestAnimationFrame(apply);
    const late = setTimeout(apply, (animationMs ?? ANIMATION_MS) + 60);
    const obs = new MutationObserver(apply);
    if (el.current) obs.observe(el.current, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(raf); clearTimeout(late); obs.disconnect(); };
  }, [marksKey, fen, orientation]);

  // Wer ziehen darf, ändert sich oft ohne neue Stellung (Gegner antwortet, Brett gesperrt).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    api.current?.set({ turnColor: turn, movable: movableConfig });
  }, [movableConfig]);

  // Das Merkmal meldet den echten Zustand erst, wenn chessground ihn übernommen hat (Tests warten darauf).
  useEffect(() => {
    if (wrap.current) wrap.current.dataset.movable = moveColor ?? "none";
  }, [fen, movableConfig]);

  const hintKey = hint.join(",");
  useEffect(() => {
    api.current?.set({ highlight: { lastMove: true, check: true, custom: new Map(hint.map(k => [k as Key, "hint"])) } });
  }, [hintKey]);

  const arrowsKey = JSON.stringify(arrows);
  useEffect(() => {
    api.current?.setAutoShapes(arrows.map(a => ({ orig: a.from as Key, dest: a.to as Key, brush: BRUSH[a.color] })));
  }, [arrowsKey]);

  // Zielfeld unter Finger/Maus während des Ziehens markieren (direkt am DOM, ohne Neuzeichnen).
  const onPointerMove = (e: PointerEvent) => {
    const h = hover.current;
    const board = el.current;
    if (!h || !board) return;
    const r = board.getBoundingClientRect();
    const dragging = !!board.querySelector("piece.dragging");
    const c = Math.floor(((e.clientX - r.left) / r.width) * 8);
    const w = Math.floor(((e.clientY - r.top) / r.height) * 8);
    if (!dragging || !(c >= 0 && c < 8 && w >= 0 && w < 8)) { h.hidden = true; return; }
    // Kreis ist doppelt so groß wie ein Feld und sitzt mittig darauf
    h.style.left = `${c * 12.5 - 6.25}%`;
    h.style.top = `${w * 12.5 - 6.25}%`;
    h.hidden = false;
  };
  const hideHover = () => { if (hover.current) hover.current.hidden = true; };

  return (
    <div class="board-wrap" ref={wrap} onPointerMove={onPointerMove} onPointerUp={hideHover} onPointerCancel={hideHover} onPointerLeave={hideHover}>
      <div class="board" ref={el} />
      <BoardCoords orientation={orientation} />
      <div class="board-hover" ref={hover} hidden aria-hidden="true" />
      {badge && (
        <div class="board-badge" key={`${badge.square}-${badge.kind}`} style={badgeStyle(badge.square, orientation)}>
          <Badge kind={badge.kind} large />
        </div>
      )}
    </div>
  );
}
