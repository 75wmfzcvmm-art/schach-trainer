"""Linien: die Eröffnung ab Zug 1 gegen häufige Gegnerantworten (Design §7.6)."""
import chess

from . import config
from .ids import line_id
from .model import Card
from .tree import Node


def find_lines(nodes: list[Node], side: str) -> list[Card]:
    kept = [n for n in nodes if n.min_share >= config.LINE_SHARE_MIN and n.path]
    parents = {n.parent_fen for n in kept}
    cards: dict[str, Card] = {}
    for n in kept:
        if n.fen in parents or n.parent_fen is None:
            continue
        moves = list(n.path)
        setup = moves.pop(0) if side == "black" else None
        if len(moves) % 2 == 0:          # endet mit Gegnerzug → abschneiden
            moves = moves[:-1]
        if not moves:
            continue
        cid = line_id(([setup] if setup else []) + moves)
        cards.setdefault(cid, Card(id=cid, type="line", entry="", opening_name="", variation="",
                                   fen=chess.STARTING_FEN, side=side, history=[], setup_move=setup,
                                   solution=moves, source="masters"))
    return list(cards.values())
