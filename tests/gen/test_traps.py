import chess

from generator import config
from generator.invariants import check_card
from generator.traps import find_trap_avoid, find_trap_punish, solution_line
from generator.tree import Node
from tests.gen.helpers import FakeEngine, Line, StubExplorer, epd_after, stats

PRE = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]
MISTAKE = "c6d4"


def fen_after(*moves):
    b = chess.Board()
    for m in moves:
        b.push_uci(m)
    return b.fen()


def table(before=20, best=200, second=30):
    return {
        epd_after(*PRE): [Line(["f8c5"], before)],
        epd_after(*PRE, MISTAKE): [Line(["f3d4", "e5d4"], best), Line(["f3e5"], second)],
        epd_after(*PRE, MISTAKE, "f3d4"): [Line(["e5d4"], -190)],
        epd_after(*PRE, MISTAKE, "f3d4", "e5d4"): [Line(["e1g1"], 210), Line(["d2d3"], 190), Line(["c2c3"], 30)],
        epd_after(*PRE, MISTAKE, "f3d4", "e5d4", "e1g1"): [Line(["d8f6"], -200)],
        epd_after(*PRE, MISTAKE, "f3d4", "e5d4", "e1g1", "d8f6"): [Line(["d2d3"], 200), Line(["c2c3"], 120)],
    }


def node():
    return Node(fen_after(*PRE, MISTAKE), PRE + [MISTAKE], fen_after(*PRE), 0.1, 0.1, 0.1)


def punish(**kw):
    eng = FakeEngine(table(**kw))
    return find_trap_punish([node()], eng, "white"), eng


def test_trap_card_solution_and_playable():
    cards, _ = punish()
    assert len(cards) == 1
    c = cards[0]
    assert c.solution == ["f3d4", "e5d4", "e1g1"]
    assert c.playable == [[], ["d2d3"]]          # Alternativen je eigenem Zug
    assert c.setup_move == MISTAKE and c.fen == fen_after(*PRE) and c.history == PRE


def test_trap_card_history_reaches_fen_and_setup_is_mistake():
    c = punish()[0][0]
    c.entry = "italian-game-white"
    assert check_card(c) == []


def test_trap_requires_balanced_before():
    assert punish(before=150)[0] == []


def test_trap_requires_gain_150():
    assert punish(best=140, second=-100)[0] == []


def test_trap_requires_gap_150():
    assert punish(best=200, second=100)[0] == []


def test_trap_uses_depth_20():
    _, eng = punish()
    assert {d for _, d in eng.calls} == {config.DEPTH}


def test_solution_line_respects_max_own_moves():
    eng = FakeEngine(table())
    line, _ = solution_line(fen_after(*PRE, MISTAKE), eng, config.DEPTH, max_own=1, min_own=1)
    assert line == ["f3d4"]


def test_trap_solution_needs_two_own_moves():
    t = table()
    t[epd_after(*PRE, MISTAKE, "f3d4", "e5d4")] = [Line(["e1g1"], 210), Line(["c2c3"], 120)]  # mehrdeutig
    assert find_trap_punish([node()], FakeEngine(t), "white") == []


def test_trap_avoid_card():
    here = fen_after(*PRE[:-1])           # Weiß am Zug nach 2…Sc6
    n = Node(here, PRE[:-1], fen_after(*PRE[:-2]), 0.5, 0.5, 0.5)
    t = {
        epd_after(*PRE[:-1]): [Line(["f1c4", "g8f6"], 40), Line(["f1b5"], 35)],
        epd_after(*PRE[:-1], "f3g5"): [Line(["d8g5"], 300)],          # Sg5?? verliert den Springer
        epd_after(*PRE[:-1], "f1c4"): [Line(["g8f6"], -40)],
        epd_after(*PRE): [Line(["g8f6"], -40)],
        epd_after(*PRE, "g8f6"): [Line(["d2d3"], 40), Line(["b1c3"], 30)],
        epd_after(*PRE, "g8f6", "d2d3"): [Line(["f8c5"], -40)],
    }
    ex = StubExplorer({(epd_after(*PRE[:-1]), "lichess"): stats(("f1c4", 50), ("f3g5", 10), ("f1b5", 40))})
    cards = find_trap_avoid([n], FakeEngine(t), ex, "white")
    assert len(cards) == 1
    c = cards[0]
    assert c.type == "trap_avoid"
    assert c.solution[0] == "f1c4" and len(c.solution[0::2]) >= 2
    assert "f1b5" in c.playable[0] and all("f3g5" not in step for step in c.playable)
    assert c.explain == ("Die Falle: 3.Sg5? sieht verlockend aus, aber dann kommt 3…Dxg5! – du verlierst den Springer. "
                         "Richtig ist 3.Lc4.")
    c.entry = "italian-game-white"
    assert check_card(c) == []


def test_solution_line_stops_when_too_many_good_moves():
    t = table()
    t[epd_after(*PRE, MISTAKE, "f3d4", "e5d4")] = [Line(["e1g1"], 210), Line(["d2d3"], 200), Line(["c2c3"], 195),
                                                    Line(["b1c3"], 190), Line(["h2h3"], 185)]
    line, _ = solution_line(fen_after(*PRE, MISTAKE), FakeEngine(t), config.DEPTH, min_own=1)
    assert line == ["f3d4"]                 # 5 Züge innerhalb der Marge: nicht eindeutig prüfbar → Linie endet


def test_solution_line_uses_multipv_5():
    eng = FakeEngine(table())
    solution_line(fen_after(*PRE, MISTAKE), eng, config.DEPTH)
    assert eng.multipvs and set(eng.multipvs) <= {1, 5} and 5 in eng.multipvs
