import chess

from generator import config
from generator.ids import card_id, task_epd
from generator.invariants import check_card
from generator.model import Card
from generator.similar import find_similar, pattern_label, pattern_of
from generator.tree import Node
from tests.gen.helpers import FakeEngine, Line, epd_after

PRE = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]
SCOTCH = ["e2e4", "e7e5", "g1f3", "b8c6", "d2d4", "e5d4"]
BIRD = ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "c6d4"]


def fen(*moves):
    b = chess.Board()
    for m in moves:
        b.push_uci(m)
    return b.fen()


def node(path, prob):
    return Node(fen(*path), list(path), fen(*path[:-1]), prob, prob, prob)


BASE = Card(id=card_id("trap_punish", task_epd(fen(*PRE), "c6d4"), "f3d4"), type="trap_punish", entry="",
            opening_name="", variation="", fen=fen(*PRE), side="white", history=PRE, setup_move="c6d4",
            solution=["f3d4", "e5d4", "e1g1"], playable=[], source="lichess")

TABLE = {
    epd_after(*SCOTCH): [Line(["f3d4"], 200), Line(["d1d4"], 30)],
    epd_after(*SCOTCH, "f3d4"): [Line(["c6d4"], -190)],
    epd_after(*SCOTCH, "f3d4", "c6d4"): [Line(["d1d4"], 200), Line(["c2c3"], 20)],
    epd_after(*SCOTCH, "f3d4", "c6d4", "d1d4"): [Line(["g8f6"], -200)],
    epd_after(*BIRD): [Line(["b5a4"], 50), Line(["e1g1"], -60)],
    epd_after(*BIRD, "f3d4"): [Line(["e5d4"], 120)],
    epd_after(*BIRD, "b5a4"): [Line(["g8f6"], -50)],
    epd_after(*BIRD, "b5a4", "g8f6"): [Line(["e1g1"], 50), Line(["d2d3"], 45)],
}
NODES = [node(PRE + ["c6d4"], 0.5), node(SCOTCH, 0.3), node(BIRD, 0.2)]


def similar(**kw):
    eng = FakeEngine(dict(TABLE))
    return find_similar(BASE, NODES, eng, **kw), eng


def test_pattern_of_and_label():
    p = pattern_of(fen(*SCOTCH), "f3d4")
    assert (p.piece, p.to_sq, p.capture) == ("N", "d4", True)
    assert pattern_label(fen(*SCOTCH), "f3d4") == "Nxd4"


def test_similar_trap_works_rule():
    cards, _ = similar()
    works = [c for c in cards if c.works]
    assert len(works) == 1
    assert works[0].solution == ["f3d4", "c6d4", "d1d4"]
    assert works[0].base_id == BASE.id and works[0].pattern == "Nxd4"


def test_similar_fails_rule_needs_unique_best():
    cards, _ = similar()
    fails = [c for c in cards if not c.works]
    assert len(fails) == 1
    assert fails[0].solution == ["b5a4", "g8f6", "e1g1"] and fails[0].playable == [[], ["d2d3"]]
    assert fails[0].pattern == "Nxd4"
    TABLE_AMBIG = dict(TABLE)
    TABLE_AMBIG[epd_after(*BIRD)] = [Line(["b5a4"], 50), Line(["e1g1"], 0)]
    assert [c for c in find_similar(BASE, NODES, FakeEngine(TABLE_AMBIG)) if not c.works] == []


def test_similar_uses_variant_depth_only():
    _, eng = similar()
    assert eng.calls and {d for _, d in eng.calls} == {config.VARIANT_DEPTH}


def test_similar_skips_same_epd_and_base():
    cards, eng = similar()
    assert all(c.id != BASE.id for c in cards)
    assert epd_after(*PRE, "c6d4") not in {e for e, _ in eng.calls}


def test_similar_limit_by_path_prob():
    cards, _ = similar(limit=1)
    assert len(cards) == 1 and cards[0].history == SCOTCH[:-1]


def test_similar_cards_have_real_history():
    for c in similar()[0]:
        c.entry = "italian-game-white"
        assert check_card(c) == []


def test_similar_keymove_works_within_margin():
    start = ["d2d4", "d7d5"]
    base = Card(id=card_id("key_move", chess.Board().epd(), "e2e4"), type="key_move", entry="", opening_name="",
                variation="", fen=chess.STARTING_FEN, side="white", history=[], setup_move=None,
                solution=["e2e4", "e7e5", "g1f3"], playable=[], source="masters")
    t = {
        epd_after(*start): [Line(["g1f3"], 40), Line(["e2e4"], 10)],
        epd_after(*start, "e2e4"): [Line(["d5e4"], -10)],
        epd_after(*start, "e2e4", "d5e4"): [Line(["b1c3"], 10)],
    }
    cards = find_similar(base, [node(start, 0.4)], FakeEngine(t))
    assert len(cards) == 1 and cards[0].works and cards[0].solution == ["e2e4", "d5e4", "b1c3"]
    assert "g1f3" in cards[0].playable[0]                 # der Stockfish-Bestzug gilt als „auch gut“
