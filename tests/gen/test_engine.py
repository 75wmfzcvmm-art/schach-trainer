from pathlib import Path

import chess
import pytest

from generator.engine import FakeEngine, Line, StockfishEngine, find_stockfish

STOCKFISH = Path(__file__).resolve().parents[2] / "bin/stockfish"


def test_fake_engine_records_multipv():
    eng = FakeEngine({})
    eng.analyse(chess.STARTING_FEN, depth=5, multipv=5)
    assert eng.multipvs == [5]


def test_fake_engine_records_depth():
    epd = chess.Board().epd()
    eng = FakeEngine({epd: [Line(["e2e4"], 30), Line(["d2d4"], 25)]})
    assert eng.analyse(chess.STARTING_FEN, depth=14, multipv=2)[0].moves == ["e2e4"]
    assert eng.calls == [(epd, 14)]


def test_fake_engine_respects_multipv():
    epd = chess.Board().epd()
    eng = FakeEngine({epd: [Line(["e2e4"], 30), Line(["d2d4"], 25)]})
    assert len(eng.analyse(chess.STARTING_FEN, depth=20)) == 1


@pytest.mark.skipif(not STOCKFISH.is_file(), reason="bin/stockfish fehlt – echter Engine-Test übersprungen")
def test_stockfish_smoke(tmp_path):
    eng = StockfishEngine(find_stockfish(), tmp_path / "engine.sqlite")
    try:
        fen = "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1"  # Grundreihenmatt
        lines = eng.analyse(fen, depth=10, multipv=2)
        assert lines[0].moves[0] == "a1a8"
        assert lines[0].cp == 10000 - 1  # Matt in 1: MATE_CP minus Zuganzahl
        assert eng.analyse(fen, depth=10, multipv=2) == lines  # aus dem Cache
    finally:
        eng.close()


def test_every_analysis_has_a_time_cap(tmp_path, monkeypatch):
    """Ein Ausreißer darf den Generator nicht stundenlang blockieren (Caro-Kann-Lauf hing 4 h)."""
    seen = []

    class FakeSimple:
        def analyse(self, board, limit, multipv=1):
            seen.append(limit)
            return [{"pv": [next(iter(board.legal_moves))], "score": chess.engine.PovScore(chess.engine.Cp(10), board.turn)}]

        def configure(self, options):
            pass

        def quit(self):
            pass

        id = {"name": "Stockfish 19"}

    monkeypatch.setattr(chess.engine.SimpleEngine, "popen_uci", staticmethod(lambda *a, **k: FakeSimple()))
    eng = StockfishEngine("stockfish", tmp_path / "e.sqlite")
    eng.analyse(chess.STARTING_FEN, depth=20)
    from generator import config
    assert seen[0].depth == 20 and seen[0].time == config.ENGINE_MAX_SECONDS
