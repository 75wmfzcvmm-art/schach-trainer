"""Baum der häufigen Fortsetzungen ab der Eröffnungsstellung (Design §7.3)."""
from __future__ import annotations

from collections import deque
from dataclasses import dataclass, field

import chess

from . import config
from .ownmoves import choose_own_move


@dataclass
class Node:
    fen: str
    path: list[str] = field(default_factory=list)
    parent_fen: str | None = None
    share: float = 1.0
    path_prob: float = 1.0
    min_share: float = 1.0


def walk_tree(opening, color: str, explorer, engine, max_ply: int = config.MAX_PLY,
              max_nodes: int = config.MAX_NODES, path_prob_min: float = config.PATH_PROB_MIN) -> list[Node]:
    board = chess.Board()
    for m in opening.moves:
        board.push_uci(m)
    me = chess.WHITE if color == "white" else chess.BLACK
    root = Node(board.fen(), list(opening.moves))
    nodes = [root]
    queue = deque([root])
    while queue and len(nodes) < max_nodes:
        node = queue.popleft()
        if len(node.path) >= max_ply:
            continue
        b = chess.Board(node.fen)
        if b.is_game_over():
            continue
        if b.turn == me:
            children = [(choose_own_move(node.fen, explorer, engine), 1.0)]
        else:
            children = [(s.uci, s.share) for s in explorer.moves(node.fen, "lichess", ratings=config.OPPONENT_RATINGS)
                        if s.share >= config.MOVE_SHARE_MIN and node.path_prob * s.share >= path_prob_min]
        for uci, share in children:
            if len(nodes) >= max_nodes:
                break
            child_board = b.copy()
            child_board.push_uci(uci)
            child = Node(child_board.fen(), node.path + [uci], node.fen, share,
                         node.path_prob * share, min(node.min_share, share))
            nodes.append(child)
            queue.append(child)
    return nodes
