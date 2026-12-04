import json
from pathlib import Path
import chess, pytest
from generator.explorer import Explorer, MoveStat, load_token, ratings_for_range

FX = json.loads((Path(__file__).parent / "fixtures" / "explorer_start.json").read_text())

class FakeResp:
    def __init__(self, data, status=200):
        self.data, self.status_code = data, status
    def json(self): return self.data
    def raise_for_status(self):
        if self.status_code >= 400: raise RuntimeError(self.status_code)

class FakeSession:
    def __init__(self, responses=None):
        self.calls = []
        self.responses = list(responses or [])
    def get(self, url, params=None, headers=None, timeout=None):
        self.calls.append((url, params, headers))
        return self.responses.pop(0) if self.responses else FakeResp(FX)

def _ex(tmp_path, session, token="t"):
    return Explorer(tmp_path / "c.sqlite", token, session=session, min_interval=0)

def test_parses_fixture_shares(tmp_path):
    moves = _ex(tmp_path, FakeSession()).moves(chess.STARTING_FEN, "lichess", ratings=[1400])
    assert moves[0] == MoveStat("e2e4", 500, 0.5)
    assert abs(sum(m.share for m in moves) - 1.0) < 1e-9

def test_sends_token_and_params(tmp_path):
    s = FakeSession()
    _ex(tmp_path, s).moves(chess.STARTING_FEN, "lichess", ratings=[1400, 1600])
    url, params, headers = s.calls[0]
    assert url == "https://explorer.lichess.org/lichess"
    assert headers["Authorization"] == "Bearer t"
    assert params["ratings"] == "1400,1600" and params["speeds"] == "blitz,rapid,classical"

def test_cache_hit_skips_network(tmp_path):
    s = FakeSession()
    ex = _ex(tmp_path, s)
    ex.moves(chess.STARTING_FEN, "masters")
    ex2 = _ex(tmp_path, s)  # neuer Prozess, gleicher Cache
    ex2.moves(chess.STARTING_FEN, "masters")
    assert len(s.calls) == 1

def test_retries_once_on_429(tmp_path, monkeypatch):
    import generator.explorer as m
    monkeypatch.setattr(m.time, "sleep", lambda s: None)
    s = FakeSession([FakeResp({}, 429), FakeResp(FX)])
    assert _ex(tmp_path, s).moves(chess.STARTING_FEN, "masters")[0].uci == "e2e4"
    assert len(s.calls) == 2

def test_missing_token_message(tmp_path):
    with pytest.raises(RuntimeError, match="LICHESS_TOKEN"):
        _ex(tmp_path, FakeSession(), token=None).moves(chess.STARTING_FEN, "masters")

def test_load_token(tmp_path):
    p = tmp_path / ".env"
    p.write_text("# Kommentar\nLICHESS_TOKEN = lip_abc \n")
    assert load_token(p) == "lip_abc"
    assert load_token(tmp_path / "fehlt") is None

def test_ratings_for_range():
    assert ratings_for_range(1400, 1800) == [1400, 1600, 1800]
    assert ratings_for_range(900, 1100) == [0, 1000]
    assert ratings_for_range(2600, 3000) == [2500]


class FlakySession(FakeSession):
    def __init__(self, failures):
        super().__init__()
        self.failures = failures
    def get(self, url, params=None, headers=None, timeout=None):
        if self.failures:
            self.failures -= 1
            self.calls.append((url, params, headers))
            import requests
            raise requests.exceptions.ConnectionError("Connection reset by peer")
        return super().get(url, params, headers, timeout)


def test_retries_connection_errors(tmp_path, monkeypatch):
    import generator.explorer as m
    waits = []
    monkeypatch.setattr(m.time, "sleep", lambda s: waits.append(s))
    s = FlakySession(failures=2)
    assert _ex(tmp_path, s).moves(chess.STARTING_FEN, "masters")[0].uci == "e2e4"
    assert len(s.calls) == 3 and len(waits) >= 2


def test_gives_clear_message_after_repeated_connection_errors(tmp_path, monkeypatch):
    import generator.explorer as m
    monkeypatch.setattr(m.time, "sleep", lambda s: None)
    with pytest.raises(RuntimeError, match="Keine Verbindung zu Lichess"):
        _ex(tmp_path, FlakySession(failures=99)).moves(chess.STARTING_FEN, "masters")
