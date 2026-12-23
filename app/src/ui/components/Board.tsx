import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { ANIMATION_MS } from "../../core/speed";
import { focusCorners } from "../../core/squares";
import type { Side } from "../../core/types";
import { Badge, type BadgeKind } from "./Badge";
import { BoardCoords } from "./BoardCoords";
import { MoveInput } from "./MoveInput";
import { applyMove, cell, parseFen, reconcile, squareAt, type Man } from "./boardModel";
import type { SkinId } from "../skins/art";
import { SkinArt } from "../skins/SkinArt";
import { assignSkins, type WornSkins } from "../skins/wear";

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
  /** Felder, über die Gambi gerade spricht: deutlich sichtbarer Ring (anders als die unauffällige Hilfe `hint`). */
  focus?: string[];
  /** Angelegte Skins der eigenen Figuren (Shop). */
  skins?: WornSkins;
}

const ARROW_COLORS = { red: "#882020", green: "#15781B", blue: "#003088" } as const;

/** Ein Finger, der auf einer eigenen Figur aufsetzt: Tipp oder (ab etwas Bewegung) Ziehen. */
interface Press { pointerId: number; from: string; id: number; x0: number; y0: number; wasSelected: boolean; dragging: boolean }

const pct = (square: string, orientation: Side) => {
  const { col, row } = cell(square, orientation);
  return { x: col * 12.5, y: row * 12.5 };
};
const place = (square: string, orientation: Side) => {
  const { col, row } = cell(square, orientation);
  return { transform: `translate(${col * 100}%, ${row * 100}%)` };
};

export function Board(props: BoardProps) {
  const { fen, orientation, movable, lastMove, arrows = [], badge, check, onMove, animationMs = ANIMATION_MS, viewOnly = false, hint = [], focus = [] } = props;
  const [men, setMen] = useState(() => parseFen(fen));
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: number; x: number; y: number } | null>(null);
  /** Gerade losgelassene Figur: sie sitzt sofort auf dem Zielfeld, ohne nachzugleiten. */
  const [dropped, setDropped] = useState<number | null>(null);
  const boardEl = useRef<HTMLDivElement>(null);
  const hoverEl = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const shownFen = useRef(fen);
  /**
   * Zug gezeigt, aber noch nicht von der App bestätigt. Rendert die App danach neu (neues props-Objekt),
   * ohne die Stellung zu ändern, hat sie den Zug abgelehnt: dann springt die Figur zurück.
   */
  const pending = useRef<{ fen: string; props: BoardProps } | null>(null);
  const uid = useId();
  /** Skin je Figuren-Kennung, damit ein Skin beim Ziehen bei seiner Figur bleibt. */
  const skinOf = useRef(new Map<number, SkinId>());
  /** Zuletzt gezogene Figuren (bei der Rochade zwei): sie liegen beim Gleiten über den anderen. */
  const lastSquares = useRef(new Map<number, string>());
  const movedIds = useRef(new Set<number>());
  /** Figuren der vorigen Darstellung: zeigt, ob noch dieselbe Partie läuft (dann wandert kein Skin auf eine andere Figur). */
  const menIds = useRef<number[]>([]);

  // Neue Stellung von der App: Figuren wiedererkennen, damit gezogene gleiten.
  useLayoutEffect(() => {
    if (fen === shownFen.current) return;
    shownFen.current = fen;
    pending.current = null;
    press.current = null;
    setDrag(null);
    setSelected(null);
    setMen(prev => reconcile(prev, parseFen(fen)));
  }, [fen]);

  // Der Browser muss die neue Lage einmal ohne Übergang berechnet haben, dann darf die Figur wieder gleiten.
  useLayoutEffect(() => {
    if (dropped === null) return;
    boardEl.current?.getBoundingClientRect();
    setDropped(null);
  }, [dropped]);

  // Zug nicht übernommen (gleiche Stellung, App hat neu gerendert): Figur zurück auf die echte Stellung.
  useEffect(() => {
    const p = pending.current;
    if (!p || p.props === props) return;
    pending.current = null;
    if (p.fen === fen) setMen(prev => reconcile(prev, parseFen(fen)));
  });

  // Gesperrt oder andere Seite am Zug: laufende Auswahl verwerfen.
  useEffect(() => { if (!movable) { setSelected(null); press.current = null; setDrag(null); } }, [movable?.color]);

  const canMove = !viewOnly && !!movable;
  const allowed = (from: string, to: string) => !!movable?.dests.get(from)?.includes(to);
  const ownMovable = (square: string) => canMove && !!movable!.dests.get(square)?.length && men.some(m => m.square === square && m.color === movable!.color);

  const play = (from: string, to: string) => {
    pending.current = { fen, props };
    setMen(prev => applyMove(prev, from, to));
    setSelected(null);
    onMove?.(from, to);
  };

  const rect = () => boardEl.current!.getBoundingClientRect();
  const hideHover = () => { if (hoverEl.current) hoverEl.current.hidden = true; };
  const showHover = (x: number, y: number) => {
    const h = hoverEl.current;
    const sq = h && squareAt(x, y, rect(), orientation);
    if (!h || !sq) { hideHover(); return; }
    const p = pct(sq, orientation);
    h.style.left = `${p.x - 6.25}%`;
    h.style.top = `${p.y - 6.25}%`;
    h.hidden = false;
  };

  const onDown = (e: PointerEvent) => {
    if (!canMove || e.button > 0 || press.current) return;
    const sq = squareAt(e.clientX, e.clientY, rect(), orientation);
    if (!sq) return;
    if (selected && allowed(selected, sq)) { play(selected, sq); return; }
    if (!ownMovable(sq)) { setSelected(null); return; }
    const man = men.find(m => m.square === sq)!;
    press.current = { pointerId: e.pointerId, from: sq, id: man.id, x0: e.clientX, y0: e.clientY, wasSelected: selected === sq, dragging: false };
    setSelected(sq);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };

  const onMovePointer = (e: PointerEvent) => {
    const p = press.current;
    if (!p || e.pointerId !== p.pointerId) return;
    const r = rect();
    // Ein leicht verwackelter Tipp bleibt ein Tipp: erst ab einem Viertel Feld wird gezogen.
    if (!p.dragging && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < r.width / 32) return;
    p.dragging = true;
    setDrag({ id: p.id, x: e.clientX - r.left, y: e.clientY - r.top });
    showHover(e.clientX, e.clientY);
  };

  const onUp = (e: PointerEvent) => {
    const p = press.current;
    if (!p || e.pointerId !== p.pointerId) return;
    press.current = null;
    setDrag(null);
    hideHover();
    if (!p.dragging) { if (p.wasSelected) setSelected(null); return; }
    const to = squareAt(e.clientX, e.clientY, rect(), orientation);
    if (to && allowed(p.from, to)) { setDropped(p.id); play(p.from, to); }
    else if (to !== p.from) setSelected(null);
  };

  const onCancel = () => { press.current = null; setDrag(null); hideHover(); };

  const turn: Side = fen.split(" ")[1] === "b" ? "black" : "white";
  const corners = focusCorners(focus, orientation);
  const marks = new Map<string, string[]>();
  const mark = (sq: string, cls: string) => marks.set(sq, [...(marks.get(sq) ?? []), cls]);
  lastMove?.forEach(sq => mark(sq, "last-move"));
  if (check) men.filter(m => m.role === "king" && m.color === turn).forEach(m => mark(m.square, "check"));
  if (selected && canMove) {
    mark(selected, "selected");
    for (const to of movable!.dests.get(selected) ?? []) mark(to, men.some(m => m.square === to) ? "move-dest oc" : "move-dest");
  }
  hint.forEach(sq => mark(sq, "hint"));
  for (const [sq, cs] of corners) mark(sq, ["focus", ...cs.map(c => `r-${c}`)].join(" "));

  const dragged = drag && men.find(m => m.id === drag.id);
  const worn = useMemo(() => {
    const next = assignSkins(men, props.skins, skinOf.current, menIds.current);
    skinOf.current = next;
    menIds.current = men.map(m => m.id);
    return next;
  }, [men, props.skins]);
  const moved = useMemo(() => {
    const now = men.filter(m => (lastSquares.current.get(m.id) ?? m.square) !== m.square);
    if (now.length) movedIds.current = new Set(now.map(m => m.id));
    lastSquares.current = new Map(men.map(m => [m.id, m.square]));
    return movedIds.current;
  }, [men]);
  const art = (m: Man) => {
    const id = worn.get(m.id);
    return id ? <SkinArt class="skin-art" id={id} side={m.color} /> : null;
  };
  const pieceStyle = (m: Man) => {
    if (drag?.id !== m.id) return place(m.square, orientation);
    const half = rect().width / 16;
    return { transform: `translate(${drag.x - half}px, ${drag.y - half}px)` };
  };

  return (
    <>
    <div class="board-wrap" data-movable={movable?.color ?? "none"}>
      <div class="board" role="img" aria-label={`Schachbrett, ${turn === "black" ? "Schwarz" : "Weiß"} am Zug`}>
        <cg-container>
          <cg-board
            ref={boardEl}
            class={viewOnly ? "view-only" : undefined}
            style={{ "--piece-ms": `${animationMs}ms` } as Record<string, string>}
            onPointerDown={canMove ? onDown : undefined}
            onPointerMove={canMove ? onMovePointer : undefined}
            onPointerUp={canMove ? onUp : undefined}
            onPointerCancel={canMove ? onCancel : undefined}
          >
            {[...marks].map(([sq, cls]) => <square key={`${sq}`} class={cls.join(" ")} style={place(sq, orientation)} />)}
            {dragged && <piece key="ghost" class={`${dragged.color} ${dragged.role} ghost${worn.has(dragged.id) ? " skin" : ""}`} style={place(dragged.square, orientation)}>{art(dragged)}</piece>}
            {men.map(m => (
              <piece key={m.id} data-square={m.square} data-skin={worn.get(m.id)} class={`${m.color} ${m.role}${worn.has(m.id) ? " skin" : ""}${drag?.id === m.id ? " dragging" : ""}${dropped === m.id ? " dropped" : ""}${moved.has(m.id) ? " moved" : ""}`} style={pieceStyle(m)}>{art(m)}</piece>
            ))}
          </cg-board>
          <Arrows arrows={arrows} orientation={orientation} uid={uid} />
        </cg-container>
      </div>
      <BoardCoords orientation={orientation} />
      <div class="board-hover" ref={hoverEl} hidden aria-hidden="true" />
      {badge && (
        <div class="board-badge" key={`${badge.square}-${badge.kind}`} style={badgeStyle(badge.square, orientation)}>
          <Badge kind={badge.kind} large />
        </div>
      )}
    </div>
    {canMove && onMove && <MoveInput fen={fen} dests={movable!.dests} onMove={play} />}
    </>
  );
}

function badgeStyle(square: string, orientation: Side) {
  const p = pct(square, orientation);
  return { left: `calc(${p.x + 12.5}% - 15px)`, top: `calc(${p.y}% - 9px)` };
}

function Arrows({ arrows, orientation, uid }: { arrows: NonNullable<BoardProps["arrows"]>; orientation: Side; uid: string }) {
  if (!arrows.length) return null;
  const center = (sq: string) => { const { col, row } = cell(sq, orientation); return { x: col + 0.5, y: row + 0.5 }; };
  return (
    <svg class="board-arrows" viewBox="0 0 8 8" aria-hidden="true">
      <defs>
        {Object.entries(ARROW_COLORS).map(([name, color]) => (
          <marker key={name} id={`${uid}-${name}`} markerWidth="4" markerHeight="4" refX="2.05" refY="2" orient="auto">
            <path d="M0,0 L4,2 L0,4 Z" fill={color} />
          </marker>
        ))}
      </defs>
      {arrows.map((a, i) => {
        const p = center(a.from), q = center(a.to);
        const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const end = { x: q.x - ((q.x - p.x) / len) * 0.3, y: q.y - ((q.y - p.y) / len) * 0.3 };
        return <line key={i} class={`arrow arrow--${a.color}`} x1={p.x} y1={p.y} x2={end.x} y2={end.y} stroke={ARROW_COLORS[a.color]} stroke-width="0.16" stroke-opacity="0.8" stroke-linecap="round" marker-end={`url(#${uid}-${a.color})`} />;
      })}
    </svg>
  );
}

declare module "preact" {
  namespace JSX {
    interface IntrinsicElements {
      "cg-container": JSX.IntrinsicElements["div"];
      "cg-board": JSX.IntrinsicElements["div"];
      square: JSX.IntrinsicElements["div"];
      piece: JSX.IntrinsicElements["div"];
    }
  }
}
