import chess

from generator.openings import Opening
from generator.tree import walk_tree
from tests.gen.helpers import FakeEngine, StubExplorer, epd_after, stats

ROOT = Opening("A00", "Test", [], chess.Board().epd())


def explorer():
    return StubExplorer({
        (epd_after(), "masters"): stats(("e2e4", 1)),
        (epd_after("e2e4"), "lichess"): stats(("e7e5", 60), ("c7c5", 38), ("a7a6", 2)),
        (epd_after("e2e4", "e7e5"), "masters"): stats(("g1f3", 1)),
        (epd_after("e2e4", "c7c5"), "masters"): stats(("g1f3", 1)),
        (epd_after("e2e4", "e7e5", "g1f3"), "lichess"): stats(("b8c6", 90), ("d7d6", 6), ("f7f6", 4)),
        (epd_after("e2e4", "c7c5", "g1f3"), "lichess"): stats(("d7d6", 98), ("h7h5", 2)),
    })


def paths(nodes):
    return {" ".join(n.path) for n in nodes}


def test_tree_respects_share_and_path_prob():
    nodes = walk_tree(ROOT, "white", explorer(), FakeEngine({}), max_ply=4, max_nodes=100)
    p = paths(nodes)
    assert "e2e4 e7e5 g1f3 b8c6" in p
    assert "e2e4 c7c5 g1f3 d7d6" in p
    assert "e2e4 a7a6" not in p                       # 2 % < 3 %
    # f7f6: 4 % ≥ 3 %, Pfad 0,6·0,04 = 0,024 ≥ 0,005 → drin
    assert "e2e4 e7e5 g1f3 f7f6" in p
    node = next(n for n in nodes if n.path == ["e2e4", "e7e5", "g1f3", "f7f6"])
    assert abs(node.path_prob - 0.6 * 0.04) < 1e-9
    assert abs(node.min_share - 0.04) < 1e-9
    parent = chess.Board()
    for m in ["e2e4", "e7e5", "g1f3"]:
        parent.push_uci(m)
    assert node.parent_fen == parent.fen()


def test_tree_drops_low_path_probability():
    ex = explorer()
    ex.table[(epd_after("e2e4", "c7c5", "g1f3"), "lichess")] = stats(("d7d6", 87), ("e7e6", 13))
    nodes = walk_tree(ROOT, "white", ex, FakeEngine({}), max_ply=4, max_nodes=100, path_prob_min=0.05)
    p = paths(nodes)
    assert "e2e4 c7c5 g1f3 e7e6" not in p             # 0,38·0,13 = 0,049 < 0,05
    assert "e2e4 c7c5 g1f3 d7d6" in p


def test_tree_stops_at_max_nodes_and_ply():
    assert max(len(n.path) for n in walk_tree(ROOT, "white", explorer(), FakeEngine({}), max_ply=2, max_nodes=100)) == 2
    assert len(walk_tree(ROOT, "white", explorer(), FakeEngine({}), max_ply=4, max_nodes=3)) == 3


def test_tree_opponent_moves_use_rating_1200():
    ex = explorer()
    walk_tree(ROOT, "white", ex, FakeEngine({}), max_ply=4, max_nodes=100)
    assert {r for _, db, r in ex.queries if db == "lichess"} == {(1200,)}
