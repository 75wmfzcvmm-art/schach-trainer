"""Varianten einer Karte: Kern bleibt, Umfeld ändert sich; Stockfish sortiert in geht / geht nicht."""
from __future__ import annotations

import random
from dataclasses import replace

import chess

from . import config
from .cards import Card, card_id
from .engine import Engine
from .traps import eval_after

VALUES = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
BACK_RANKS = chess.BB_RANK_1 | chess.BB_RANK_8


def core_squares(card: Card) -> list[str]:
    b = chess.Board(card.fen)
    squares = {b.king(chess.WHITE), b.king(chess.BLACK)}
    for uci in ([card.setup_move] if card.setup_move else []) + card.solution:
        m = chess.Move.from_uci(uci)
        squares |= {m.from_square, m.to_square}
        if b.is_en_passant(m):
            squares.add(m.to_square + (-8 if b.turn == chess.WHITE else 8))
        if b.is_castling(m):
            rank = chess.square_rank(m.from_square)
            squares |= {chess.square(f, rank) for f in range(8)} & {chess.square(0, rank), chess.square(7, rank),
                                                                      chess.square(3, rank), chess.square(5, rank)}
        b.push(m)
    squares |= {b.king(chess.WHITE), b.king(chess.BLACK)}
    return sorted(chess.square_name(s) for s in squares if s is not None)


def _balance(b: chess.Board) -> int:
    return sum(VALUES[p.piece_type] * (1 if p.color else -1) for p in b.piece_map().values())


def perturb(fen: str, core: list[str], rng: random.Random) -> str | None:
    orig = chess.Board(fen)
    b = orig.copy()
    core_set = {chess.parse_square(s) for s in core}
    for _ in range(rng.choice([1, 2])):
        movable = [s for s, p in b.piece_map().items() if s not in core_set and p.piece_type != chess.KING]
        empty = [s for s in chess.SQUARES if b.piece_at(s) is None and s not in core_set]
        op = rng.choice(["move", "remove", "add"])
        if op in ("move", "remove") and not movable:
            op = "add"
        if op == "move":
            sq = rng.choice(movable)
            piece = b.piece_at(sq)
            targets = [t for t in empty if not (piece.piece_type == chess.PAWN and chess.BB_SQUARES[t] & BACK_RANKS)]
            if not targets:
                return None
            b.remove_piece_at(sq)
            b.set_piece_at(rng.choice(targets), piece)
        elif op == "remove":
            pawns = [s for s in movable if b.piece_at(s).piece_type == chess.PAWN]
            if not pawns:
                return None
            b.remove_piece_at(rng.choice(pawns))     # nur Bauern: Material bleibt nah am Original
        else:
            colors = [c for c in (chess.WHITE, chess.BLACK) if len(b.pieces(chess.PAWN, c)) < 8]
            targets = [t for t in empty if not chess.BB_SQUARES[t] & BACK_RANKS]
            if not targets or not colors:
                return None
            b.set_piece_at(rng.choice(targets), chess.Piece(chess.PAWN, rng.choice(colors)))
    b.ep_square = None
    b.castling_rights = b.clean_castling_rights()
    if not b.is_valid() or b.board_fen() == orig.board_fen():
        return None
    if b.is_check() != orig.is_check():
        return None
    if abs(_balance(b) - _balance(orig)) > 2:
        return None
    return b.fen()


def classify(card: Card, new_fen: str, engine: Engine) -> Card | None:
    b = chess.Board(new_fen)
    if card.setup_move:
        try:
            b.push_uci(card.setup_move)
        except ValueError:
            return None
    pos = b.fen()
    if chess.Move.from_uci(card.solution[0]) not in b.legal_moves:
        return None
    d = config.VARIANT_DEPTH
    line = linear_line(pos, engine, d)
    if line and line[0:3:2] == card.solution[0:3:2] and (len(line) + 1) // 2 >= config.MIN_OWN_MOVES:
        b2 = chess.Board(pos)
        for m in line[:-1]:
            b2.push_uci(m)
        if eval_after(b2.fen(), line[-1], engine, d) >= config.TRAP_GAIN_MIN_CP:
            return _variant(card, new_fen, line, True)
    best = engine.analyse(pos, multipv=2, depth=d)
    if not best or best[0][0] == card.solution[0]:
        return None
    if len(best) > 1 and best[0][1] - best[1][1] < config.TRAP_GAP_MIN_CP:
        return None
    if best[0][1] - eval_after(pos, card.solution[0], engine, d) < config.TRAP_GAIN_MIN_CP:
        return None
    sol = line if line and line[0] == best[0][0] else [best[0][0]]
    return _variant(card, new_fen, sol, False)


def linear_line(fen: str, engine: Engine, depth: int) -> list[str]:
    """Eine Lösungslinie ohne Verzweigung: eigene Züge eindeutig, Gegner spielt seinen besten Zug."""
    b = chess.Board(fen)
    line: list[str] = []
    for _ in range(config.MAX_OWN_MOVES):
        res = engine.analyse(b.fen(), multipv=2, depth=depth)
        if not res or (len(res) > 1 and res[0][1] - res[1][1] < config.TRAP_GAP_MIN_CP):
            break
        b.push_uci(res[0][0])
        line.append(res[0][0])
        if b.is_game_over():
            break
        reply = engine.analyse(b.fen(), multipv=1, depth=depth)
        if not reply:
            break
        b.push_uci(reply[0][0])
        line.append(reply[0][0])
    if line and len(line) % 2 == 0:
        line = line[:-1]
    return line


def _variant(card: Card, fen: str, solution: list[str], works: bool) -> Card:
    setup = [card.setup_move] if card.setup_move else []
    v = replace(card, id=card_id(fen, setup + solution), fen=fen, solution=solution, playable=[],
                base_id=card.id, works=works)
    v.core_squares = core_squares(v)
    return v


def make_variants(card: Card, engine: Engine, n_target: int, seed: int = 0) -> list[Card]:
    if len(card.solution) < 3:
        return []
    rng = random.Random(f"{seed}:{card.id}")
    core = card.core_squares or core_squares(card)
    out: dict[str, Card] = {}
    for _ in range(n_target * config.VARIANT_ATTEMPTS_PER_TARGET):
        if len(out) >= n_target:
            break
        fen = perturb(card.fen, core, rng)
        if fen is None:
            continue
        v = classify(card, fen, engine)
        if v and v.id not in out and v.id != card.id:
            out[v.id] = v
    return list(out.values())
