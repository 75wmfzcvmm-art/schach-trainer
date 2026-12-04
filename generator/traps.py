"""Eröffnungsbaum ablaufen, Fallen bestrafen / Fallen vermeiden."""
from __future__ import annotations

from collections import deque
from dataclasses import dataclass, field
from typing import Iterator

import chess

from . import config
from .cards import Card, card_id
from .engine import Engine
from .openings import Opening


@dataclass
class Node:
    fen: str
    parent_fen: str | None
    last_move: str | None
    ply: int
    prob: float
    path: list[str] = field(default_factory=list)   # Züge ab Grundstellung bis `fen`
    min_share: float = 1.0                          # seltenster Gegnerzug auf dem Weg


def _color(side: str) -> chess.Color:
    return chess.WHITE if side == "white" else chess.BLACK


def walk_tree(start: Opening, side: str, explorer, ratings: list[int] | None) -> Iterator[Node]:
    """Eigene Seite: häufigster Meisterzug (sonst Lichess). Gegner: alle Züge ab MOVE_SHARE_MIN."""
    me = _color(side)
    root = chess.Board(start.fen)
    queue = deque([Node(root.fen(), None, None, root.ply(), 1.0, list(start.uci), 1.0)])
    seen = {root.epd()}
    count = 0
    while queue and count < config.MAX_NODES:
        node = queue.popleft()
        yield node
        count += 1
        if node.ply >= config.MAX_PLY:
            continue
        board = chess.Board(node.fen)
        if board.turn == me:
            stats = explorer.moves(node.fen, "masters") or explorer.moves(node.fen, "lichess", ratings=ratings)
            children = [(stats[0].uci, 1.0)] if stats else []
        else:
            stats = explorer.moves(node.fen, "lichess", ratings=ratings)
            children = [(s.uci, s.share) for s in stats
                        if s.share >= config.MOVE_SHARE_MIN and node.prob * s.share >= config.PATH_PROB_MIN]
        for uci, share in children:
            child = board.copy()
            try:
                child.push_uci(uci)
            except ValueError:
                continue
            if child.epd() in seen:
                continue
            seen.add(child.epd())
            opp = board.turn != me
            queue.append(Node(child.fen(), node.fen, uci, child.ply(), node.prob * share, node.path + [uci],
                              min(node.min_share, share) if opp else node.min_share))


def _after(fen: str, uci: str) -> chess.Board:
    b = chess.Board(fen)
    b.push_uci(uci)
    return b


def eval_after(fen: str, uci: str, engine: Engine, depth: int | None = None) -> int:
    """Bewertung aus Sicht der Seite, die `uci` gespielt hat."""
    b = _after(fen, uci)
    if b.is_checkmate():
        return config.MATE_CP
    if b.is_game_over():
        return 0
    res = engine.analyse(b.fen(), multipv=1, depth=depth)
    return -res[0][1] if res else 0


def solution_lines(fen: str, engine: Engine, depth: int | None = None) -> list[list[str]]:
    """Alle eindeutigen Lösungslinien ab `fen` (eigene Seite am Zug). Linien enden mit eigenem Zug."""
    lines: list[list[str]] = []

    def own(board: chess.Board, line: list[str], n_own: int) -> None:
        res = engine.analyse(board.fen(), multipv=2, depth=depth)
        if not res or (len(res) > 1 and res[0][1] - res[1][1] < config.TRAP_GAP_MIN_CP):
            lines.append(line)
            return
        move = res[0][0]
        board = board.copy()
        board.push_uci(move)
        line = line + [move]
        if n_own + 1 >= config.MAX_OWN_MOVES or board.is_game_over():
            lines.append(line)
            return
        replies = engine.analyse(board.fen(), multipv=config.MAX_REPLIES, depth=depth)
        if not replies:
            lines.append(line)
            return
        best = replies[0][1]
        for uci, cp in replies:
            if best - cp <= config.PLAYABLE_MARGIN_CP:
                nb = board.copy()
                nb.push_uci(uci)
                own(nb, line + [uci], n_own + 1)

    own(chess.Board(fen), [], 0)
    out = []
    for line in lines:
        if line and len(line) % 2 == 0:      # endet mit Gegnerzug → abschneiden
            line = line[:-1]
        if (len(line) + 1) // 2 < config.MIN_OWN_MOVES:
            continue
        b = chess.Board(fen)
        for m in line[:-1]:
            b.push_uci(m)
        if eval_after(b.fen(), line[-1], engine, depth) >= config.TRAP_GAIN_MIN_CP and line not in out:
            out.append(line)
    return out


def _difficulty(solution: list[str]) -> int:
    return 1200 + 100 * ((len(solution) + 1) // 2)


def find_punish_cards(nodes: list[Node], engine: Engine, opening: Opening, side: str) -> list[Card]:
    me = _color(side)
    cards: dict[str, Card] = {}
    for n in nodes:
        if n.parent_fen is None or n.last_move is None or chess.Board(n.fen).turn != me:
            continue
        before = engine.analyse(n.parent_fen, multipv=1)
        if not before or abs(before[0][1]) > config.TRAP_BEFORE_MAX_CP:
            continue
        res = engine.analyse(n.fen, multipv=2)
        if not res or res[0][1] < config.TRAP_GAIN_MIN_CP:
            continue
        if len(res) > 1 and res[0][1] - res[1][1] < config.TRAP_GAP_MIN_CP:
            continue
        for line in solution_lines(n.fen, engine):
            cid = card_id(n.parent_fen, [n.last_move] + line)
            cards.setdefault(cid, Card(
                id=cid, type="trap_punish", opening_eco=opening.eco, opening_name=opening.name,
                fen=n.parent_fen, side=side, setup_move=n.last_move, solution=line,
                difficulty=_difficulty(line), source="explorer+stockfish", history=n.path[:-1]))
    return list(cards.values())


def find_avoid_cards(nodes: list[Node], engine: Engine, explorer, opening: Opening, side: str,
                     ratings: list[int] | None) -> list[Card]:
    me = _color(side)
    cards: dict[str, Card] = {}
    for n in nodes:
        if chess.Board(n.fen).turn != me:
            continue
        best = engine.analyse(n.fen, multipv=5)
        if not best:
            continue
        top_move, top_cp = best[0]
        blunders = []
        for s in explorer.moves(n.fen, "lichess", ratings=ratings):
            if s.share < config.MOVE_SHARE_MIN or s.uci == top_move:
                continue
            if top_cp - eval_after(n.fen, s.uci, engine) >= config.TRAP_GAIN_MIN_CP:
                blunders.append(s.uci)
        if not blunders:
            continue
        playable = [u for u, cp in best[1:] if top_cp - cp <= config.PLAYABLE_MARGIN_CP and u not in blunders]
        fen, setup = (n.parent_fen, n.last_move) if n.parent_fen else (n.fen, None)
        cid = card_id(fen, ([setup] if setup else []) + [top_move] + ["avoid"])
        cards.setdefault(cid, Card(
            id=cid, type="trap_avoid", opening_eco=opening.eco, opening_name=opening.name,
            fen=fen, side=side, setup_move=setup, solution=[top_move], playable=playable,
            difficulty=1300, source="explorer+stockfish", history=n.path[:-1] if n.parent_fen else n.path))
    return list(cards.values())


def find_line_cards(nodes: list[Node], opening: Opening, side: str) -> list[Card]:
    """Eine Karte je Blatt des Baums (nur Gegnerantworten ab LINE_SHARE_MIN), ab Zug 1."""
    kept = [n for n in nodes if n.min_share >= config.LINE_SHARE_MIN]
    parents = {n.parent_fen for n in kept}
    cards: dict[str, Card] = {}
    start = chess.STARTING_FEN
    white = side == "white"
    for n in kept:
        if n.fen in parents or not n.path or n.parent_fen is None:   # nur Linien über die Eröffnung hinaus
            continue
        moves = list(n.path)
        setup = None if white else moves.pop(0)
        if len(moves) % 2 == 0:            # endet mit Gegnerzug → abschneiden
            moves = moves[:-1]
        if not moves:
            continue
        cid = card_id(start, ([setup] if setup else []) + moves + ["line"])
        cards.setdefault(cid, Card(
            id=cid, type="line", opening_eco=opening.eco, opening_name=opening.name, fen=start, side=side,
            setup_move=setup, solution=moves, difficulty=1200, source="explorer", history=[]))
    return list(cards.values())
