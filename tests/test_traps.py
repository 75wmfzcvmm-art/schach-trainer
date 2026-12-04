import chess
from generator import config
from generator.engine import FakeEngine
from generator.openings import Opening
from generator.traps import Node, walk_tree, find_punish_cards, find_avoid_cards, solution_lines
from tests.helpers import table_from_line, fen_after, FakeExplorer

S = chess.STARTING_FEN
E4 = ["e2e4"]
MAIN = E4 + ["e7e5"]
OP = Opening("C20", "King's Pawn Game", "1. e4", ["e2e4"], fen_after(S, E4))

BASE_STEPS = [
    (E4, [("e7e5", 0)]),
    (MAIN, [("g1f3", 400), ("d2d4", 100)]),
    (MAIN + ["g1f3"], [("b8c6", -400), ("d7d6", -600)]),
    (MAIN + ["g1f3", "b8c6"], [("f1c4", 450), ("f1b5", 200)]),
    (MAIN + ["g1f3", "b8c6", "f1c4"], [("g8f6", -450), ("h7h6", -700)]),
    (MAIN + ["g1f3", "b8c6", "f1c4", "g8f6"], [("b1c3", 500), ("d2d3", 300)]),
    (MAIN + ["g1f3", "b8c6", "f1c4", "g8f6", "b1c3"], [("f8c5", -500)]),
    (MAIN + ["g1f3", "b8c6", "f1c4", "g8f6", "b1c3", "f8c5"], [("d2d3", 500), ("e1g1", 480)]),
]

def node(path, prev):
    return Node(fen=fen_after(S, path), parent_fen=fen_after(S, prev), last_move=path[-1], ply=len(path), prob=1.0)

def test_solution_lines_stop_when_not_unique():
    eng = FakeEngine(table_from_line(S, BASE_STEPS))
    lines = solution_lines(fen_after(S, MAIN), eng)
    assert lines == [["g1f3", "b8c6", "f1c4", "g8f6", "b1c3"]]

def test_punish_detects_trap():
    eng = FakeEngine(table_from_line(S, BASE_STEPS))
    cards = find_punish_cards([node(MAIN, E4)], eng, OP, side="white")
    assert len(cards) == 1
    c = cards[0]
    assert c.type == "trap_punish" and c.side == "white"
    assert c.setup_move == "e7e5" and c.fen == fen_after(S, E4)
    assert c.solution == ["g1f3", "b8c6", "f1c4", "g8f6", "b1c3"]
    assert c.opening_name == "King's Pawn Game"

def test_rejects_non_unique():
    steps = list(BASE_STEPS)
    steps[1] = (MAIN, [("g1f3", 400), ("d2d4", 320)])
    eng = FakeEngine(table_from_line(S, steps))
    assert find_punish_cards([node(MAIN, E4)], eng, OP, side="white") == []

def test_rejects_unbalanced_before():
    steps = list(BASE_STEPS)
    steps[0] = (E4, [("e7e5", -250)])  # Schwarz stand schon schlecht
    eng = FakeEngine(table_from_line(S, steps))
    assert find_punish_cards([node(MAIN, E4)], eng, OP, side="white") == []

def test_branches_per_reply():
    p = MAIN + ["g1f3"]
    steps = list(BASE_STEPS)
    steps[2] = (p, [("b8c6", -400), ("d7d6", -420)])
    steps += [
        (p + ["d7d6"], [("d2d4", 450), ("b1c3", 200)]),
        (p + ["d7d6", "d2d4"], [("c8g4", -450)]),
        (p + ["d7d6", "d2d4", "c8g4"], [("f1e2", 500), ("h2h3", 300)]),
        (p + ["d7d6", "d2d4", "c8g4", "f1e2"], [("g4f3", -500)]),
        (p + ["d7d6", "d2d4", "c8g4", "f1e2", "g4f3"], [("e2f3", 500), ("d1f3", 490)]),
    ]
    eng = FakeEngine(table_from_line(S, steps))
    cards = find_punish_cards([node(MAIN, E4)], eng, OP, side="white")
    assert len(cards) == 2
    assert len({c.id for c in cards}) == 2

def test_transposition_dedup():
    eng = FakeEngine(table_from_line(S, BASE_STEPS))
    n1 = node(MAIN, E4)
    n2 = Node(fen=n1.fen, parent_fen=n1.parent_fen, last_move="e7e5", ply=8, prob=0.5)
    assert len(find_punish_cards([n1, n2], eng, OP, side="white")) == 1

def test_avoid_card_excludes_blunder():
    steps = [
        (MAIN, [("g1f3", 30), ("b1c3", 20), ("f1c4", 15), ("d1h5", -300)]),
        (MAIN + ["g1f3"], [("b8c6", -30)]),
        (MAIN + ["d1h5"], [("g8f6", 300)]),
    ]
    eng = FakeEngine(table_from_line(S, steps))
    ex = FakeExplorer({(chess.Board(fen_after(S, MAIN)).epd(), "lichess"): [("g1f3", 0.6), ("d1h5", 0.1)]})
    cards = find_avoid_cards([node(MAIN, E4)], eng, ex, OP, side="white", ratings=[1400])
    assert len(cards) == 1
    c = cards[0]
    assert c.type == "trap_avoid" and c.solution == ["g1f3"]
    assert "d1h5" not in c.playable and set(c.playable) == {"b1c3", "f1c4"}

def test_walk_tree_branches_and_limits(monkeypatch):
    monkeypatch.setattr(config, "MAX_PLY", 4)
    a = chess.Board(fen_after(S, E4)).epd()
    ex = FakeExplorer({
        (a, "lichess"): [("e7e5", 0.5), ("c7c5", 0.48), ("a7a6", 0.02)],
        (chess.Board(fen_after(S, MAIN)).epd(), "masters"): [("g1f3", 0.7), ("f1c4", 0.3)],
        (chess.Board(fen_after(S, E4 + ["c7c5"])).epd(), "masters"): [("g1f3", 0.9)],
    })
    nodes = list(walk_tree(OP, "white", ex, ratings=[1400]))
    fens = {chess.Board(n.fen).epd() for n in nodes}
    assert chess.Board(fen_after(S, E4 + ["a7a6"])).epd() not in fens       # < 3 %
    assert chess.Board(fen_after(S, MAIN + ["g1f3"])).epd() in fens         # Meisterzug
    assert chess.Board(fen_after(S, MAIN + ["f1c4"])).epd() not in fens     # nur häufigster eigener Zug
    assert max(n.ply for n in nodes) <= 4


def test_cards_carry_history_to_their_position():
    eng = FakeEngine(table_from_line(S, BASE_STEPS))
    n = Node(fen=fen_after(S, MAIN), parent_fen=fen_after(S, E4), last_move="e7e5", ply=2, prob=1.0, path=MAIN)
    c = find_punish_cards([n], eng, OP, side="white")[0]
    assert c.history == E4
    assert fen_after(S, c.history) == c.fen


def test_walk_tree_records_paths_and_min_share(monkeypatch):
    monkeypatch.setattr(config, "MAX_PLY", 4)
    a = chess.Board(fen_after(S, E4)).epd()
    ex = FakeExplorer({
        (a, "lichess"): [("e7e5", 0.9), ("c7c5", 0.04)],
        (chess.Board(fen_after(S, MAIN)).epd(), "masters"): [("g1f3", 0.7)],
    })
    nodes = {chess.Board(n.fen).epd(): n for n in walk_tree(OP, "white", ex, ratings=[1400])}
    nf3 = nodes[chess.Board(fen_after(S, MAIN + ["g1f3"])).epd()]
    assert nf3.path == MAIN + ["g1f3"]
    assert nf3.min_share == 0.9
    assert nodes[chess.Board(fen_after(S, E4 + ["c7c5"])).epd()].min_share == 0.04


def test_line_cards_from_tree_leaves():
    from generator.traps import find_line_cards
    root = Node(fen_after(S, E4), None, None, 1, 1.0, path=E4, min_share=1.0)
    n1 = Node(fen_after(S, MAIN), root.fen, "e7e5", 2, 0.6, path=MAIN, min_share=0.6)
    n2 = Node(fen_after(S, MAIN + ["g1f3"]), n1.fen, "g1f3", 3, 0.6, path=MAIN + ["g1f3"], min_share=0.6)
    n3 = Node(fen_after(S, MAIN + ["g1f3", "b8c6"]), n2.fen, "b8c6", 4, 0.5, path=MAIN + ["g1f3", "b8c6"], min_share=0.6)
    rare = Node(fen_after(S, E4 + ["a7a6"]), root.fen, "a7a6", 2, 0.04, path=E4 + ["a7a6"], min_share=0.04)
    sic = Node(fen_after(S, E4 + ["c7c5"]), root.fen, "c7c5", 2, 0.3, path=E4 + ["c7c5"], min_share=0.3)
    sic2 = Node(fen_after(S, E4 + ["c7c5", "g1f3"]), sic.fen, "g1f3", 3, 0.3, path=E4 + ["c7c5", "g1f3"], min_share=0.3)
    cards = find_line_cards([root, n1, n2, n3, rare, sic, sic2], OP, "white")
    sols = sorted(c.solution for c in cards)
    assert sols == [["e2e4", "c7c5", "g1f3"], ["e2e4", "e7e5", "g1f3"]]   # Gegnerzug am Ende abgeschnitten, seltene Linie fehlt
    assert all(c.type == "line" and c.fen == S and c.setup_move is None and c.history == [] for c in cards)


def test_line_cards_for_black_start_with_setup_move():
    from generator.traps import find_line_cards
    root = Node(fen_after(S, E4), None, None, 1, 1.0, path=E4, min_share=1.0)
    n1 = Node(fen_after(S, MAIN), root.fen, "e7e5", 2, 1.0, path=MAIN, min_share=1.0)
    n2 = Node(fen_after(S, MAIN + ["g1f3"]), n1.fen, "g1f3", 3, 0.6, path=MAIN + ["g1f3"], min_share=0.6)
    c = find_line_cards([root, n1, n2], OP, "black")[0]
    assert c.setup_move == "e2e4" and c.solution == ["e7e5"] and c.side == "black"
