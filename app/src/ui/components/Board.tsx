import { Chessground } from "chessground";
import type { Api } from "chessground/api";
import type { Key } from "chessground/types";
import { useEffect, useRef } from "preact/hooks";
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
}

const BRUSH = { red: "red", green: "green", blue: "blue" } as const;

function badgeStyle(square: string, orientation: Side) {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const col = orientation === "white" ? file : 7 - file;
  const row = orientation === "white" ? 7 - rank : rank;
  return { left: `calc(${(col + 1) * 12.5}% - 15px)`, top: `calc(${row * 12.5}% - 9px)` };
}

export function Board({ fen, orientation, movable, lastMove, arrows = [], badge, check, onMove }: BoardProps) {
  const el = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;

  useEffect(() => {
    api.current = Chessground(el.current!, {
      coordinates: true,
      animation: { enabled: true, duration: 260 },
      highlight: { lastMove: true, check: true },
      premovable: { enabled: false },
      draggable: { enabled: true, showGhost: true },
      drawable: { enabled: false, visible: true },
      movable: { free: false, showDests: true, events: { after: (o, d) => moveRef.current?.(o, d) } },
    });
    return () => api.current?.destroy();
  }, []);

  useEffect(() => {
    const turn = fen.split(" ")[1] === "b" ? "black" : "white";
    api.current?.set({
      fen,
      orientation,
      turnColor: turn,
      check: check ? turn : false,
      lastMove: lastMove as Key[] | undefined,
      movable: movable
        ? { color: movable.color, dests: movable.dests as Map<Key, Key[]> }
        : { color: undefined, dests: new Map() },
    });
    api.current?.setAutoShapes(arrows.map(a => ({ orig: a.from as Key, dest: a.to as Key, brush: BRUSH[a.color] })));
    // Erst jetzt nimmt chessground Züge an; das Merkmal meldet den echten Zustand (Tests warten darauf).
    if (wrap.current) wrap.current.dataset.movable = movable?.color ?? "none";
  }, [fen, orientation, movable, lastMove?.[0], lastMove?.[1], check, JSON.stringify(arrows)]);

  return (
    <div class="board-wrap" ref={wrap}>
      <div class="board" ref={el} />
      {badge && (
        <div class="board-badge" key={`${badge.square}-${badge.kind}`} style={badgeStyle(badge.square, orientation)}>
          <Badge kind={badge.kind} large />
        </div>
      )}
    </div>
  );
}
