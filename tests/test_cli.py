import json
import chess, pytest
import generator.__main__ as cli
from generator.engine import FakeEngine
from generator.cards import read_cards
from tests.helpers import table_from_line, fen_after, FakeExplorer

S = chess.STARTING_FEN
R = ["e2e4", "e7e5"]
N3 = R + ["g1f3"]
T = N3 + ["f7f6"]
LINE = ["f3e5", "f6e5", "d1h5", "g7g6", "h5e5", "d8e7", "e5h8", "e7e4"]
STEPS = [
    (R, [("g1f3", 40), ("b1c3", 30)]),
    (N3, [("b8c6", 20), ("f7f6", -150)]),
    (T, [("f3e5", 300), ("b1c3", 100)]),
    (T + LINE[:1], [("f6e5", -300)]),
    (T + LINE[:2], [("d1h5", 400), ("b1c3", 100)]),
    (T + LINE[:3], [("g7g6", -400)]),
    (T + LINE[:4], [("h5e5", 450), ("d2d3", 100)]),
    (T + LINE[:5], [("d8e7", -450)]),
    (T + LINE[:6], [("e5h8", 600), ("e5e7", 300)]),
    (T + LINE[:7], [("e7e4", -600)]),
    (T + LINE, [("f1e2", 600), ("e1d1", 590)]),
]

def epd(path): return chess.Board(fen_after(S, path)).epd()

def setup(monkeypatch, explorer_table):
    monkeypatch.setattr(cli, "make_engine", lambda depth: FakeEngine(table_from_line(S, STEPS)))
    monkeypatch.setattr(cli, "make_explorer", lambda: FakeExplorer(explorer_table))

FULL = {(epd(N3), "lichess"): [("f7f6", 1.0)], (epd(T), "masters"): [("f3e5", 0.7), ("b1c3", 0.1)]}

def test_generate_with_fakes(tmp_path, monkeypatch, capsys):
    setup(monkeypatch, FULL)
    out = tmp_path / "x.cards.json"
    code = cli.main(["generate", "--eroeffnung", "King's Knight Opening", "--farbe", "weiss",
                     "--rating", "1400-1800", "--varianten", "0", "--out", str(out)])
    assert code == 0
    cards = read_cards(out)
    types = {c.type for c in cards}
    assert {"trap_punish", "key_move"} <= types
    trap = next(c for c in cards if c.type == "trap_punish")
    assert trap.solution == LINE[:7] and trap.setup_move == "f7f6" and trap.core_squares
    assert "Karten" in capsys.readouterr().out

def test_zero_cards_exit_code_2(tmp_path, monkeypatch, capsys):
    setup(monkeypatch, {})
    out = tmp_path / "x.cards.json"
    code = cli.main(["generate", "--eroeffnung", "King's Knight Opening", "--farbe", "weiss", "--rating", "1400-1800",
                     "--varianten", "0", "--out", str(out)])
    assert code == 2 and not out.exists()
    assert "0 Karten" in capsys.readouterr().out

def test_unknown_opening_lists_suggestions(monkeypatch, capsys):
    setup(monkeypatch, {})
    code = cli.main(["generate", "--eroeffnung", "Sicilian", "--farbe", "schwarz", "--rating", "1400-1800"])
    assert code == 1
    assert "Sicilian Defense" in capsys.readouterr().err

def test_openings_command(tmp_path):
    out = tmp_path / "openings.json"
    assert cli.main(["openings", "--out", str(out)]) == 0
    assert len(json.loads(out.read_text())) > 2000

def test_bad_rating_format(capsys):
    assert cli.main(["generate", "--eroeffnung", "x", "--farbe", "weiss", "--rating", "1400"]) == 1


def test_network_failure_prints_message_not_traceback(tmp_path, monkeypatch, capsys):
    class Down:
        def moves(self, *a, **k):
            raise RuntimeError("Keine Verbindung zu Lichess (test)")
    monkeypatch.setattr(cli, "make_engine", lambda depth: FakeEngine(table_from_line(S, STEPS)))
    monkeypatch.setattr(cli, "make_explorer", lambda: Down())
    code = cli.main(["generate", "--eroeffnung", "King's Knight Opening", "--farbe", "weiss", "--rating", "1400-1800"])
    assert code == 3
    assert "Keine Verbindung zu Lichess" in capsys.readouterr().err


def test_interrupt_during_variants_keeps_finished_cards(tmp_path, monkeypatch):
    setup(monkeypatch, FULL)
    def boom(*a, **k):
        raise KeyboardInterrupt
    monkeypatch.setattr(cli, "make_variants", boom)
    out = tmp_path / "x.cards.json"
    code = cli.main(["generate", "--eroeffnung", "King's Knight Opening", "--farbe", "weiss",
                     "--rating", "1400-1800", "--varianten", "3", "--out", str(out)])
    assert code == 130
    assert {c.type for c in read_cards(out)} >= {"trap_punish", "key_move"}


def test_generate_adds_lines_variation_and_respects_bis_zug(tmp_path, monkeypatch):
    from generator import config
    setup(monkeypatch, FULL)
    out = tmp_path / "x.cards.json"
    assert cli.main(["generate", "--eroeffnung", "King's Knight Opening", "--farbe", "weiss", "--rating", "1400-1800",
                     "--varianten", "0", "--bis-zug", "12", "--out", str(out)]) == 0
    assert config.MAX_PLY == 24
    cards = read_cards(out)
    assert any(c.type == "line" for c in cards)
    trap = next(c for c in cards if c.type == "trap_punish")
    assert trap.variation and trap.history == N3
