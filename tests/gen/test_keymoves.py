import chess

from generator.invariants import check_card
from generator.keymoves import find_key_moves
from generator.tree import Node
from tests.gen.helpers import FakeEngine, Line, StubExplorer, epd_after, stats

START = Node(chess.STARTING_FEN, [], None)


def explorer():
    return StubExplorer({
        (epd_after(), "masters"): stats(("e2e4", 60), ("d2d4", 30)),
        (epd_after("e2e4"), "masters"): stats(("c7c5", 50), ("e7e5", 40)),
        (epd_after("e2e4", "c7c5"), "masters"): stats(("g1f3", 80)),
        (epd_after("e2e4", "c7c5", "g1f3"), "masters"): stats(("d7d6", 50)),
        (epd_after("e2e4", "c7c5", "g1f3", "d7d6"), "masters"): stats(("d2d4", 90)),
        (epd_after("e2e4", "c7c5", "g1f3", "d7d6", "d2d4"), "masters"): stats(("c5d4", 99)),
        (epd_after("e2e4", "c7c5", "g1f3", "d7d6", "d2d4", "c5d4"), "masters"): stats(("f3d4", 99)),
    })


def engine(**override):
    t = {
        epd_after(): [Line(["e2e4"], 30), Line(["d2d4"], 28), Line(["c2c4"], 20)],
        epd_after("e2e4", "c7c5"): [Line(["g1f3"], 30), Line(["b1c3"], 25)],
        epd_after("e2e4", "c7c5", "g1f3", "d7d6"): [Line(["d2d4"], 30)],
    }
    t.update(override)
    return FakeEngine(t)


def test_key_move_extended_along_master_line():
    cards = find_key_moves([START], explorer(), engine(), "white")
    assert len(cards) == 1
    c = cards[0]
    assert c.type == "key_move"
    assert c.solution == ["e2e4", "c7c5", "g1f3", "d7d6", "d2d4"]
    assert [set(p) for p in c.playable] == [{"d2d4", "c2c4"}, {"b1c3"}]   # leere Schritte am Ende entfallen
    c.entry = "x-white"
    assert check_card(c) == []


def test_key_move_stops_when_engine_disagrees():
    eng = engine(**{epd_after("e2e4", "c7c5", "g1f3", "d7d6"): [Line(["b1c3"], 100), Line(["d2d4"], 30)]})
    c = find_key_moves([START], explorer(), eng, "white")[0]
    assert c.solution == ["e2e4", "c7c5", "g1f3"]


def test_key_move_with_single_own_move_dropped():
    eng = engine(**{epd_after("e2e4", "c7c5"): [Line(["b1c3"], 100), Line(["g1f3"], 30)]})
    assert find_key_moves([START], explorer(), eng, "white") == []


def test_key_move_max_6_own_moves():
    c = find_key_moves([START], explorer(), engine(), "white", max_own=2)[0]
    assert c.solution == ["e2e4", "c7c5", "g1f3"]


def test_key_move_requires_share_and_ratio():
    ex = explorer()
    ex.table[(epd_after(), "masters")] = stats(("e2e4", 45), ("d2d4", 40), ("c2c4", 15))
    assert find_key_moves([START], ex, engine(), "white") == []
    ex.table[(epd_after(), "masters")] = stats(("e2e4", 55), ("d2d4", 45))   # Verhältnis 1,22 < 1,5
    assert find_key_moves([START], ex, engine(), "white") == []
