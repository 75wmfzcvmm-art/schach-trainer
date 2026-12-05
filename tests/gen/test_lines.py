import chess

from generator.ids import line_id
from generator.invariants import check_card
from generator.lines import find_lines
from generator.tree import Node


def fen(*moves):
    b = chess.Board()
    for m in moves:
        b.push_uci(m)
    return b.fen()


def n(path, min_share=0.5):
    return Node(fen(*path), list(path), fen(*path[:-1]) if path else None, 0.5, 0.5, min_share)


WHITE_TREE = [
    n([], 1.0), n(["e2e4"], 1.0),
    n(["e2e4", "e7e5"]), n(["e2e4", "e7e5", "g1f3"]),
    n(["e2e4", "c7c5"]), n(["e2e4", "c7c5", "g1f3"]), n(["e2e4", "c7c5", "g1f3", "d7d6"]),
    n(["e2e4", "a7a6"], 0.04),
]


def test_line_white_starts_with_own_move():
    lines = {tuple(c.solution) for c in find_lines(WHITE_TREE, "white")}
    assert ("e2e4", "e7e5", "g1f3") in lines


def test_line_trailing_opponent_move_cut():
    lines = {tuple(c.solution) for c in find_lines(WHITE_TREE, "white")}
    assert ("e2e4", "c7c5", "g1f3") in lines
    assert all(len(l) % 2 == 1 for l in lines)


def test_distinct_cards_per_opponent_variation_and_rare_replies_skipped():
    cards = find_lines(WHITE_TREE, "white")
    assert len(cards) == 2
    assert all("a7a6" not in c.solution for c in cards)


def test_line_black_first_move_is_setup():
    tree = [n(["e2e4"], 1.0), n(["e2e4", "c7c6"], 1.0), n(["e2e4", "c7c6", "d2d4"]),
            n(["e2e4", "c7c6", "d2d4", "d7d5"])]
    tree[0].parent_fen = fen()
    cards = find_lines(tree, "black")
    assert len(cards) == 1
    c = cards[0]
    assert c.setup_move == "e2e4" and c.solution == ["c7c6", "d2d4", "d7d5"]
    assert c.history == [] and c.fen == chess.STARTING_FEN
    assert c.id == line_id(["e2e4", "c7c6", "d2d4", "d7d5"])
    c.entry = "caro-kann-defense-black"
    assert check_card(c) == []
