import { Chess, type Square } from "chess.js";

import type { PieceSlot } from "./skins";

export type { PieceSlot };

/** Liefert die Startfelder und festen Plätze der Figuren einer Seite. */
export function startSlots(side: "white" | "black"): Map<string, PieceSlot> {
  const rank = side === "white" ? "1" : "8";
  const pawnRank = side === "white" ? "2" : "7";
  const slots = new Map<string, PieceSlot>([
    [`e${rank}`, "king"],
    [`d${rank}`, "queen"],
    [`a${rank}`, "rook-a"],
    [`h${rank}`, "rook-h"],
    [`b${rank}`, "knight-b"],
    [`g${rank}`, "knight-g"],
    [`c${rank}`, "bishop-c"],
    [`f${rank}`, "bishop-f"],
  ]);
  for (const file of "abcdefgh") {
    slots.set(`${file}${pawnRank}`, `pawn-${file}` as PieceSlot);
  }
  return slots;
}

/** Verfolgt die Plätze der eigenen Figuren durch UCI-Züge ab der Grundstellung. */
export function slotsAfter(history: string[], side: "white" | "black"): Map<string, PieceSlot> {
  const game = new Chess();
  const slots = new Map(startSlots(side));
  const ownColor = side === "white" ? "w" : "b";

  for (const uci of history) {
    if (uci.length < 4) break;
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const movingPiece = game.get(from as Square);
    if (!movingPiece) break;

    const movingSlot = slots.get(from);
    const targetPiece = game.get(to as Square);
    const enPassant = movingPiece.type === "p" && from[0] !== to[0] && !targetPiece;
    const capturedSquare = enPassant ? `${to[0]}${from[1]}` : to;
    let move;
    try {
      move = game.move({ from: from as Square, to: to as Square, promotion: uci[4] });
    } catch {
      break;
    }

    if (targetPiece && targetPiece.color === ownColor) slots.delete(to);
    if (enPassant && capturedSquare) slots.delete(capturedSquare);

    if (movingPiece.color === ownColor && movingSlot) {
      slots.delete(from);
      slots.set(to, movingSlot);
    }

    if (move.isKingsideCastle() || move.isQueensideCastle()) {
      const rank = from[1];
      const rookFrom = move.isKingsideCastle() ? `h${rank}` : `a${rank}`;
      const rookTo = move.isKingsideCastle() ? `f${rank}` : `d${rank}`;
      const rookSlot = slots.get(rookFrom);
      slots.delete(rookFrom);
      if (rookSlot) slots.set(rookTo, rookSlot);
    }
  }

  return slots;
}

/** Verfolgt die Plätze nach den Hauptzügen und einer zusätzlichen Zugfolge. */
export function slotsAfterOnBoard(
  history: string[],
  extra: string[],
  side: "white" | "black",
): Map<string, PieceSlot> {
  return slotsAfter(history.concat(extra), side);
}
