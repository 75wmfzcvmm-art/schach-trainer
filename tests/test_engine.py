import chess, pytest
from generator.engine import FakeEngine, Stockfish, find_stockfish

START = chess.STARTING_FEN

def test_fake_engine_sorted():
    eng = FakeEngine({chess.Board().epd(): [("d2d4", 20), ("e2e4", 35), ("g1f3", 25)]})
    assert eng.analyse(START, multipv=2) == [("e2e4", 35), ("g1f3", 25)]

def test_fake_engine_unknown_position_raises():
    with pytest.raises(KeyError):
        FakeEngine({}).analyse(START)

def test_mate_score_clamped():
    from generator.engine import score_to_cp
    assert score_to_cp(chess.engine.PovScore(chess.engine.Mate(2), chess.WHITE), chess.WHITE) >= 9900
    assert score_to_cp(chess.engine.PovScore(chess.engine.Mate(-1), chess.WHITE), chess.WHITE) <= -9900
    assert score_to_cp(chess.engine.PovScore(chess.engine.Cp(12345), chess.WHITE), chess.WHITE) == 10000

def _have_sf():
    try:
        find_stockfish(); return True
    except FileNotFoundError:
        return False

@pytest.mark.skipif(not _have_sf(), reason="kein Stockfish-Binary gefunden (läuft auf dem Mac)")
def test_stockfish_smoke():
    with Stockfish(find_stockfish(), depth=8) as sf:
        res = sf.analyse(START, multipv=3)
    assert len(res) == 3
    b = chess.Board()
    assert all(chess.Move.from_uci(m) in b.legal_moves for m, _ in res)
