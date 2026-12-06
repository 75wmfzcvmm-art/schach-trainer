"""Fallen bestrafen und Fallen vermeiden (Design §7.3)."""
from __future__ import annotations

import chess

from . import config
from .engine import eval_after
from .ids import card_id, task_epd
from .explain import explain_trap_avoid
from .model import Card
from .tree import Node


def solution_line(fen: str, engine, depth: int, min_own: int = config.MIN_OWN_MOVES,
                  max_own: int = config.MAX_OWN_MOVES, gap: int = config.TRAP_GAP_MIN_CP
                  ) -> tuple[list[str], list[list[str]]] | None:
    """Lösung ab `fen` (eigene Seite am Zug): eigener Bestzug, beste Gegnerantwort, … Endet mit eigenem Zug.

    Alternativen ≤ PLAYABLE_MARGIN_CP werden „spielbar“; liegt eine Alternative zwischen dieser Marge und
    `gap`, ist der Zug mehrdeutig und die Lösung endet davor.
    """
    board = chess.Board(fen)
    line: list[str] = []
    playable: list[list[str]] = []
    own = 0
    while own < max_own:
        res = engine.analyse(board.fen(), depth=depth, multipv=config.MULTIPV)
        if not res:
            break
        best = res[0]
        diffs = [(l.moves[0], best.cp - l.cp) for l in res[1:]]
        if any(config.PLAYABLE_MARGIN_CP < d < gap for _, d in diffs):
            break
        if len(res) >= config.MULTIPV and diffs[-1][1] <= config.PLAYABLE_MARGIN_CP:
            break      # noch mehr gleich gute Züge, als geprüft wurden: nicht eindeutig
        move = best.moves[0]
        board.push_uci(move)
        line.append(move)
        playable.append([m for m, d in diffs if d <= config.PLAYABLE_MARGIN_CP])
        own += 1
        if own >= max_own or board.is_game_over():
            break
        reply = engine.analyse(board.fen(), depth=depth)
        if not reply:
            break
        board.push_uci(reply[0].moves[0])
        line.append(reply[0].moves[0])
    if len(line) % 2 == 0 and line:
        line.pop()
    if len(line[0::2]) < min_own:
        return None
    playable = playable[:len(line[0::2])]
    while playable and not playable[-1]:
        playable.pop()
    return line, playable


def _after(fen: str, uci: str) -> str:
    b = chess.Board(fen)
    b.push_uci(uci)
    return b.fen()


def _side_color(side: str) -> chess.Color:
    return chess.WHITE if side == "white" else chess.BLACK


def _make(card_type: str, fen: str, setup: str | None, history: list[str], side: str,
          line: list[str], playable: list[list[str]], source: str) -> Card:
    return Card(id=card_id(card_type, task_epd(fen, setup), line[0]), type=card_type, entry="", opening_name="",
                variation="", fen=fen, side=side, history=history, setup_move=setup, solution=line,
                playable=playable, source=source)


def find_trap_punish(nodes: list[Node], engine, side: str, depth: int = config.DEPTH) -> list[Card]:
    me = _side_color(side)
    cards: dict[str, Card] = {}
    for n in nodes:
        if n.parent_fen is None or not n.path or chess.Board(n.fen).turn != me:
            continue
        before = engine.analyse(n.parent_fen, depth=depth)
        if not before or abs(before[0].cp) > config.TRAP_BEFORE_MAX_CP:
            continue
        res = engine.analyse(n.fen, depth=depth, multipv=config.MULTIPV)
        if not res or res[0].cp < config.TRAP_GAIN_MIN_CP:
            continue
        if len(res) > 1 and res[0].cp - res[1].cp < config.TRAP_GAP_MIN_CP:
            continue
        found = solution_line(n.fen, engine, depth)
        if not found:
            continue
        line, playable = found
        board = chess.Board(n.fen)
        for m in line[:-1]:
            board.push_uci(m)
        if eval_after(board.fen(), line[-1], engine, depth) < config.TRAP_GAIN_MIN_CP:
            continue
        card = _make("trap_punish", n.parent_fen, n.path[-1], n.path[:-1], side, line, playable, "lichess")
        cards.setdefault(card.id, card)
    return list(cards.values())


def find_trap_avoid(nodes: list[Node], engine, explorer, side: str, depth: int = config.DEPTH) -> list[Card]:
    me = _side_color(side)
    cards: dict[str, Card] = {}
    for n in nodes:
        if chess.Board(n.fen).turn != me:
            continue
        best = engine.analyse(n.fen, depth=depth, multipv=config.MULTIPV)
        if not best:
            continue
        top = best[0]
        blunders = [s.uci for s in explorer.moves(n.fen, "lichess", ratings=config.OPPONENT_RATINGS)
                    if s.share >= config.MOVE_SHARE_MIN and s.uci != top.moves[0]
                    and top.cp - eval_after(n.fen, s.uci, engine, depth) >= config.TRAP_GAIN_MIN_CP]
        if not blunders:
            continue
        found = solution_line(n.fen, engine, depth, gap=config.PLAYABLE_MARGIN_CP)
        if not found:
            continue
        line, playable = found
        playable = [[p for p in step if p not in blunders] for step in playable]
        if n.parent_fen and n.path:
            fen, setup, history = n.parent_fen, n.path[-1], n.path[:-1]
        else:
            fen, setup, history = n.fen, None, list(n.path)
        card = _make("trap_avoid", fen, setup, history, side, line, playable, "lichess")
        refuted = engine.analyse(_after(n.fen, blunders[0]), depth=depth)
        if refuted and refuted[0].moves:
            card.explain = explain_trap_avoid(n.fen, blunders[0], refuted[0].moves[0], line)
        cards.setdefault(card.id, card)
    return list(cards.values())
