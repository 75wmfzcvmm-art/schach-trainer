"""Ähnliche echte Stellungen, in denen dasselbe Muster geht oder nicht geht (Design §7.5)."""
from __future__ import annotations

from dataclasses import dataclass

import chess

from . import config
from .engine import eval_after
from .ids import card_id, task_epd
from .model import Card
from .traps import solution_line
from .tree import Node


@dataclass(frozen=True)
class Pattern:
    piece: str
    to_sq: str
    capture: bool


def pattern_of(fen: str, uci: str) -> Pattern:
    board = chess.Board(fen)
    move = chess.Move.from_uci(uci)
    piece = board.piece_at(move.from_square)
    return Pattern(piece.symbol().upper(), chess.square_name(move.to_square), board.is_capture(move))


def pattern_label(fen: str, uci: str) -> str:
    return chess.Board(fen).san(chess.Move.from_uci(uci))


def _matching_move(board: chess.Board, p: Pattern) -> str | None:
    for m in sorted(board.legal_moves, key=lambda m: m.uci()):
        piece = board.piece_at(m.from_square)
        if (piece.symbol().upper() == p.piece and chess.square_name(m.to_square) == p.to_sq
                and board.is_capture(m) == p.capture):
            return m.uci()
    return None


def _forced_line(fen: str, first: str, first_alts: list[str], engine, depth: int, gap: int
                 ) -> tuple[list[str], list[list[str]]] | None:
    """Erster Zug vorgegeben (Alternativen dazu: first_alts), dann beste Antwort und Fortsetzung wie solution_line."""
    board = chess.Board(fen)
    board.push_uci(first)
    if board.is_game_over():
        return [first], [first_alts]
    reply = engine.analyse(board.fen(), depth=depth)
    if not reply:
        return [first], [first_alts]
    board.push_uci(reply[0].moves[0])
    rest = solution_line(board.fen(), engine, depth, min_own=0, max_own=config.MAX_OWN_MOVES - 1, gap=gap)
    if not rest or not rest[0]:
        return [first], [first_alts]
    return [first, reply[0].moves[0]] + rest[0], [first_alts] + rest[1]


def find_similar(base: Card, nodes: list[Node], engine, depth: int = config.VARIANT_DEPTH,
                 limit: int = config.SIMILAR_PER_PATTERN) -> list[Card]:
    if base.type not in ("trap_punish", "key_move"):
        return []
    task = chess.Board(base.fen)
    if base.setup_move:
        task.push_uci(base.setup_move)
    pattern = pattern_of(task.fen(), base.solution[0])
    seen = {task.epd()}
    out: list[Card] = []
    for n in sorted(nodes, key=lambda n: -n.path_prob):
        if len(out) >= limit:
            break
        board = chess.Board(n.fen)
        if board.turn != task.turn or board.epd() in seen:
            continue
        seen.add(board.epd())
        move = _matching_move(board, pattern)
        if not move:
            continue
        res = engine.analyse(n.fen, depth=depth, multipv=config.MULTIPV)
        if not res:
            continue
        best = res[0]
        gap_to_second = best.cp - res[1].cp if len(res) > 1 else config.MATE_CP
        move_cp = next((l.cp for l in res if l.moves[0] == move), None)
        if move_cp is None:
            move_cp = eval_after(n.fen, move, engine, depth)
        found, works = None, True
        if base.type == "trap_punish" and best.moves[0] == move and gap_to_second >= config.TRAP_GAP_MIN_CP:
            found = solution_line(n.fen, engine, depth)
            if found:
                b = chess.Board(n.fen)
                for m in found[0][:-1]:
                    b.push_uci(m)
                if eval_after(b.fen(), found[0][-1], engine, depth) < config.TRAP_GAIN_MIN_CP:
                    found = None
        elif base.type == "key_move" and best.cp - move_cp <= config.PLAYABLE_MARGIN_CP:
            alts = [l.moves[0] for l in res if l.moves[0] != move and best.cp - l.cp <= config.PLAYABLE_MARGIN_CP]
            found = _forced_line(n.fen, move, alts, engine, depth, config.PLAYABLE_MARGIN_CP)
        elif best.cp - move_cp >= config.TRAP_GAIN_MIN_CP and gap_to_second >= config.UNIQUE_BEST_CP:
            found, works = solution_line(n.fen, engine, depth, gap=config.UNIQUE_BEST_CP), False
        if not found:
            continue
        line, playable = found
        if not config.MIN_OWN_MOVES <= len(line[0::2]) <= config.MAX_OWN_MOVES:
            continue
        fen, setup, history = (n.parent_fen, n.path[-1], n.path[:-1]) if n.parent_fen and n.path \
            else (n.fen, None, list(n.path))
        out.append(Card(id=card_id(base.type, task_epd(fen, setup), line[0]), type=base.type, entry="",
                        opening_name="", variation="", fen=fen, side=base.side, history=history, setup_move=setup,
                        solution=line, playable=[[p for p in step if p != move or works] for step in playable], base_id=base.id,
                        works=works, pattern=pattern_label(n.fen, move), source=base.source))
    return out
