import pytest
import requests

from generator.explorer import Explorer
from tests.gen.helpers import FakeResponse

BODY = {"moves": [{"uci": "e2e4", "white": 6, "draws": 2, "black": 2},
                  {"uci": "d2d4", "white": 5, "draws": 3, "black": 2}]}


class Clock:
    def __init__(self):
        self.t = 0.0
        self.sleeps: list[float] = []

    def now(self):
        return self.t

    def sleep(self, s):
        self.sleeps.append(s)
        self.t += s


def make(tmp_path, responses, clock=None):
    clock = clock or Clock()
    calls = []

    def get(url, params=None, headers=None, timeout=None):
        calls.append(params)
        r = responses.pop(0)
        if isinstance(r, Exception):
            raise r
        return r

    ex = Explorer("token", tmp_path / "c.sqlite", sleep=clock.sleep, clock=clock.now, get=get)
    return ex, calls, clock


def test_moves_returns_shares_sorted(tmp_path):
    ex, _, _ = make(tmp_path, [FakeResponse(body=BODY)])
    res = ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "masters")
    assert [m.uci for m in res] == ["e2e4", "d2d4"]
    assert res[0].total == 10 and res[0].share == pytest.approx(0.5)


def test_explorer_rate_limit_one_per_second(tmp_path):
    ex, _, clock = make(tmp_path, [FakeResponse(body=BODY), FakeResponse(body=BODY)])
    ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "lichess", ratings=[1200])
    ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 2", "lichess", ratings=[1200])
    assert clock.sleeps == [pytest.approx(1.0)]


def test_explorer_sends_ratings_and_speeds(tmp_path):
    ex, calls, _ = make(tmp_path, [FakeResponse(body=BODY)])
    ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "lichess", ratings=[1200])
    assert calls[0]["ratings"] == "1200"
    assert calls[0]["speeds"] == "blitz,rapid,classical"


def test_explorer_429_waits_60s(tmp_path):
    ex, _, clock = make(tmp_path, [FakeResponse(status=429), FakeResponse(body=BODY)])
    assert ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "masters")
    assert 60 in clock.sleeps


def test_explorer_retries_5_15_45_then_raises(tmp_path):
    err = requests.exceptions.ConnectionError("weg")
    ex, _, clock = make(tmp_path, [err, err, err, err])
    with pytest.raises(RuntimeError, match="Keine Verbindung"):
        ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "masters")
    assert [s for s in clock.sleeps if s in (5, 15, 45)] == [5, 15, 45]


def test_explorer_uses_cache(tmp_path):
    ex, calls, _ = make(tmp_path, [FakeResponse(body=BODY)])
    fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    ex.moves(fen, "masters")
    ex.moves(fen, "masters")
    assert len(calls) == 1


def test_explorer_without_token_explains(tmp_path):
    ex = Explorer(None, tmp_path / "c.sqlite", get=lambda *a, **k: FakeResponse(body=BODY))
    with pytest.raises(RuntimeError, match="Token"):
        ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "masters")


def test_explorer_normalizes_castling_notation(tmp_path):
    body = {"moves": [{"uci": "e1h1", "white": 5, "draws": 1, "black": 1}, {"uci": "d2d3", "white": 1, "draws": 1, "black": 1}]}
    ex, _, _ = make(tmp_path, [FakeResponse(body=body)])
    fen = "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"
    assert [m.uci for m in ex.moves(fen, "masters")] == ["e1g1", "d2d3"]


def test_explorer_skips_illegal_moves(tmp_path):
    body = {"moves": [{"uci": "e2e5", "white": 5, "draws": 1, "black": 1}, {"uci": "d2d4", "white": 1, "draws": 1, "black": 1}]}
    ex, _, _ = make(tmp_path, [FakeResponse(body=body)])
    assert [m.uci for m in ex.moves("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "masters")] == ["d2d4"]
