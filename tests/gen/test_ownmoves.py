import chess

from generator import config
from generator.ownmoves import choose_own_move
from tests.gen.helpers import FakeEngine, Line, StubExplorer, epd_after, stats

START = chess.STARTING_FEN
S = epd_after()


def test_own_move_prefers_masters():
    ex = StubExplorer({(S, "masters"): stats(("d2d4", 70), ("e2e4", 30))})
    eng = FakeEngine({})
    assert choose_own_move(START, ex, eng) == "d2d4"
    assert eng.calls == []


def test_own_move_fallback_strong_players_if_engine_agrees():
    ex = StubExplorer({(S, "lichess"): stats(("g1f3", 50), ("e2e4", 40))})
    eng = FakeEngine({S: [Line(["e2e4"], 30)], epd_after("g1f3"): [Line(["d7d5"], -10)]})
    assert choose_own_move(START, ex, eng) == "g1f3"
    assert (S, "lichess", tuple(config.STRONG_RATINGS)) in ex.queries
    assert all(d == config.DEPTH for _, d in eng.calls)


def test_own_move_falls_back_to_engine_best():
    ex = StubExplorer({(S, "lichess"): stats(("g2g4", 50))})
    eng = FakeEngine({S: [Line(["e2e4"], 30)], epd_after("g2g4"): [Line(["d7d5"], 80)]})
    assert choose_own_move(START, ex, eng) == "e2e4"


def test_own_move_engine_only_when_no_games():
    eng = FakeEngine({S: [Line(["c2c4"], 20)]})
    assert choose_own_move(START, StubExplorer(), eng) == "c2c4"
