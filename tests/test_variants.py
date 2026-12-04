import random
import chess
from generator.cards import Card, card_id
from generator.engine import FakeEngine
from generator.variants import core_squares, perturb, classify
from tests.helpers import table_from_line, fen_after

S = chess.STARTING_FEN
E4 = ["e2e4"]
SOL = ["g1f3", "b8c6", "f1c4", "g8f6", "b1c3"]
CARD = Card(id=card_id(fen_after(S, E4), ["e7e5"] + SOL), type="trap_punish", opening_eco="C20",
            opening_name="King's Pawn Game", fen=fen_after(S, E4), side="white", setup_move="e7e5",
            solution=SOL)

def test_core_contains_kings_and_solution_squares():
    core = core_squares(CARD)
    assert {"e1", "e8", "e7", "e5", "g1", "f3", "b8", "c6", "f1", "c4", "g8", "f6", "b1", "c3"} <= set(core)

def test_perturb_never_touches_core():
    core = core_squares(CARD)
    orig = chess.Board(CARD.fen)
    for seed in range(100):
        f = perturb(CARD.fen, core, random.Random(seed))
        if f is None:
            continue
        b = chess.Board(f)
        for sq in core:
            s = chess.parse_square(sq)
            assert b.piece_at(s) == orig.piece_at(s)

def test_perturb_valid_positions():
    core = core_squares(CARD)
    made = 0
    for seed in range(100):
        f = perturb(CARD.fen, core, random.Random(seed))
        if f is None:
            continue
        made += 1
        b = chess.Board(f)
        assert b.is_valid() and f != CARD.fen
        assert not any(b.piece_at(s) and b.piece_at(s).piece_type == chess.PAWN for s in list(chess.SquareSet(chess.BB_RANK_1 | chess.BB_RANK_8)))
    assert made > 50

def _no_a2(fen):
    b = chess.Board(fen); b.remove_piece_at(chess.A2); return b.fen()

def test_classify_works():
    nf = _no_a2(CARD.fen)
    M = ["e7e5"]
    steps = [
        (M, [("g1f3", 400), ("d2d4", 100)]),
        (M + SOL[:1], [("b8c6", -400)]),
        (M + SOL[:2], [("f1c4", 450), ("f1b5", 200)]),
        (M + SOL[:3], [("g8f6", -450)]),
        (M + SOL[:4], [("b1c3", 500), ("d2d3", 300)]),
        (M + SOL, [("f8c5", -500)]),
        (M + SOL + ["f8c5"], [("d2d3", 500), ("e1g1", 480)]),
    ]
    v = classify(CARD, nf, FakeEngine(table_from_line(nf, steps)))
    assert v is not None and v.works and v.base_id == CARD.id
    assert v.solution == SOL and v.fen == nf and v.id != CARD.id

def test_classify_fails():
    nf = _no_a2(CARD.fen)
    M = ["e7e5"]
    steps = [
        (M, [("d2d4", 400), ("g1f3", 100)]),
        (M + ["g1f3"], [("b8c6", 300)]),
        (M + ["d2d4"], [("e5d4", -400)]),
        (M + ["d2d4", "e5d4"], [("d1d4", 420), ("g1f3", 400)]),
    ]
    v = classify(CARD, nf, FakeEngine(table_from_line(nf, steps)))
    assert v is not None and not v.works and v.solution == ["d2d4"]

def test_classify_discards_unclear():
    nf = _no_a2(CARD.fen)
    steps = [(["e7e5"], [("g1f3", 120), ("d2d4", 100)]), (["e7e5", "g1f3"], [("b8c6", -120)])]
    assert classify(CARD, nf, FakeEngine(table_from_line(nf, steps))) is None


class RecordingEngine:
    def __init__(self, inner):
        self.inner, self.depths = inner, []
    def analyse(self, fen, multipv=1, depth=None):
        self.depths.append(depth)
        return self.inner.analyse(fen, multipv=multipv, depth=depth)


def test_variants_use_reduced_depth():
    from generator import config
    nf = _no_a2(CARD.fen)
    M = ["e7e5"]
    steps = [
        (M, [("g1f3", 400), ("d2d4", 100)]),
        (M + SOL[:1], [("b8c6", -400)]),
        (M + SOL[:2], [("f1c4", 450), ("f1b5", 200)]),
        (M + SOL[:3], [("g8f6", -450)]),
        (M + SOL[:4], [("b1c3", 500), ("d2d3", 300)]),
        (M + SOL, [("f8c5", -500)]),
        (M + SOL + ["f8c5"], [("d2d3", 500), ("e1g1", 480)]),
    ]
    eng = RecordingEngine(FakeEngine(table_from_line(nf, steps)))
    classify(CARD, nf, eng)
    assert eng.depths and set(eng.depths) == {config.VARIANT_DEPTH}
    assert config.VARIANT_DEPTH < config.DEPTH


class CountingEngine(RecordingEngine):
    def __init__(self, inner):
        super().__init__(inner)
        self.fens = []
    def analyse(self, fen, multipv=1, depth=None):
        self.fens.append(chess.Board(fen).epd())
        return super().analyse(fen, multipv, depth)


def test_classify_follows_one_line_without_branching():
    # Gegner hat zwei gleich gute Antworten: die alte Version verzweigte bei jedem Gegnerzug.
    nf = _no_a2(CARD.fen)
    M = ["e7e5"]
    steps = [
        (M, [("g1f3", 400), ("d2d4", 100)]),
        (M + SOL[:1], [("b8c6", -400), ("d7d6", -410)]),
        (M + SOL[:2], [("f1c4", 450), ("f1b5", 200)]),
        (M + SOL[:3], [("g8f6", -450), ("h7h6", -460)]),
        (M + SOL[:4], [("b1c3", 500), ("d2d3", 300)]),
        (M + SOL, [("f8c5", -500)]),
        (M + SOL + ["f8c5"], [("d2d3", 500), ("e1g1", 480)]),
        (M + ["g1f3", "d7d6"], [("f1c4", 450), ("f1b5", 200)]),
    ]
    eng = CountingEngine(FakeEngine(table_from_line(nf, steps)))
    v = classify(CARD, nf, eng)
    assert v is not None and v.works and v.solution == SOL
    branch = chess.Board(fen_after(nf, M + ["g1f3", "d7d6"])).epd()
    assert branch not in eng.fens
    assert len(eng.fens) <= 2 * 6 + 2
