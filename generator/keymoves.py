"""Schlüsselzüge der Meister, verlängert auf 2–6 eigene Züge (Design §7.4)."""
from __future__ import annotations

import chess

from . import config
from .engine import eval_after
from .ids import card_id, task_epd
from .model import Card
from .ownmoves import choose_own_move
from .tree import Node


def _extend(fen: str, first: str, explorer, engine, depth: int, max_own: int) -> tuple[list[str], list[list[str]]]:
    board = chess.Board(fen)
    line: list[str] = []
    playable: list[list[str]] = []
    own = 0
    move = first
    while own < max_own:
        res = engine.analyse(board.fen(), depth=depth, multipv=config.MULTIPV)
        if not res:
            break
        best = res[0]
        if len(res) >= config.MULTIPV and best.cp - res[-1].cp <= config.PLAYABLE_MARGIN_CP:
            break      # zu viele gleich gute Züge: nicht eindeutig prüfbar
        move_cp = next((l.cp for l in res if l.moves[0] == move), None)
        if move_cp is None:
            move_cp = eval_after(board.fen(), move, engine, depth)
        if best.cp - move_cp > config.PLAYABLE_MARGIN_CP:
            break
        playable.append([l.moves[0] for l in res if l.moves[0] != move and best.cp - l.cp <= config.PLAYABLE_MARGIN_CP])
        board.push_uci(move)
        line.append(move)
        own += 1
        if own >= max_own or board.is_game_over():
            break
        replies = explorer.moves(board.fen(), "masters")
        if not replies:
            break
        board.push_uci(replies[0].uci)
        line.append(replies[0].uci)
        if board.is_game_over():
            break
        move = choose_own_move(board.fen(), explorer, engine, depth)
    if line and len(line) % 2 == 0:
        line.pop()
    playable = playable[:len(line[0::2])]
    while playable and not playable[-1]:
        playable.pop()
    return line, playable


def find_key_moves(nodes: list[Node], explorer, engine, side: str, depth: int = config.DEPTH,
                   max_own: int = config.MAX_OWN_MOVES) -> list[Card]:
    me = chess.WHITE if side == "white" else chess.BLACK
    cards: dict[str, Card] = {}
    for n in nodes:
        if chess.Board(n.fen).turn != me:
            continue
        masters = explorer.moves(n.fen, "masters")
        if not masters or masters[0].share < config.KEY_SHARE_MIN:
            continue
        if len(masters) > 1 and masters[0].total < config.KEY_RATIO_MIN * masters[1].total:
            continue
        line, playable = _extend(n.fen, masters[0].uci, explorer, engine, depth, max_own)
        if len(line[0::2]) < config.MIN_OWN_MOVES:
            continue
        if n.parent_fen and n.path:
            fen, setup, history = n.parent_fen, n.path[-1], n.path[:-1]
        else:
            fen, setup, history = n.fen, None, list(n.path)
        cid = card_id("key_move", task_epd(fen, setup), line[0])
        cards.setdefault(cid, Card(id=cid, type="key_move", entry="", opening_name="", variation="", fen=fen,
                                   side=side, history=history, setup_move=setup, solution=line,
                                   playable=playable, source="masters"))
    return list(cards.values())
