import json
from pathlib import Path

import chess

from generator import config
from generator.cli import run_explain
from generator.engine import FakeEngine, Line
from generator.invariants import Entry
from generator.model import Card, card_to_json
from generator.openings import load_openings
from generator.why import (_position_reasons, _quiet_reasons, contrast, describe_difference, explain_line_card, explain_pack, explain_position, outcome,
                           refutation, tempting_move)

BLACKBURNE = "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"   # nach 3…Sd4


def card(**kw) -> Card:
    base = dict(id="a", type="key_move", entry="e", opening_name="X", variation="X", side="white", history=[],
                setup_move=None, playable=[])
    return Card(**{**base, **kw})


def epd(fen: str, *moves: str) -> str:
    b = chess.Board(fen)
    for m in moves:
        b.push_uci(m)
    return b.epd()


def test_a_capture_that_is_simply_taken_back_wins_nothing():
    # 1.Txd5 Txd5: Turm gegen Turm
    fen = "3r2k1/8/8/3r4/8/8/8/3R2K1 w - - 0 1"
    engine = FakeEngine({epd(fen, "d1d5"): [Line(["d8d5"], 500)], epd(fen, "d1d5", "d8d5"): []})
    assert outcome(chess.Board(fen), ["d1d5"], engine, 1) is None


def test_a_free_piece_is_won_only_if_stockfish_agrees():
    fen = "6k1/8/8/3n4/8/8/8/3R2K1 w - - 0 1"
    assert outcome(chess.Board(fen), ["d1d5"], FakeEngine({epd(fen, "d1d5"): [Line(["g8f7"], -500)]}), 1) == "eine Figur"
    assert outcome(chess.Board(fen), ["d1d5"], FakeEngine({epd(fen, "d1d5"): [Line(["g8f7"], 0)]}), 1) is None


def test_recapturing_is_no_gain():
    before = chess.Board("6k1/8/4n3/3B4/8/8/8/3R2K1 b - - 0 1")
    task = before.copy()
    task.push_uci("g8h8")
    task.remove_piece_at(chess.D5)
    task.set_piece_at(chess.D5, chess.Piece(chess.KNIGHT, chess.BLACK))
    task.remove_piece_at(chess.E6)
    engine = FakeEngine({epd(task.fen(), "d1d5"): [Line(["h8g8"], -500)]})
    assert outcome(task, ["d1d5"], engine, 1) == "eine Figur"
    assert outcome(task, ["d1d5"], engine, 1, before=before) is None


def test_refutation_names_the_double_attack():
    engine = FakeEngine({epd(BLACKBURNE, "f3e5"): [Line(["d8g5"], 200)], epd(BLACKBURNE, "f3e5", "d8g5"): [Line(["e5f7"], -200)]})
    assert refutation(chess.Board(BLACKBURNE), "f3e5", engine, 1) == (
        "dann kommt 4…Dg5! mit Doppelangriff auf den Springer e5 und den Bauern g2.")


def test_difference_names_only_what_really_differs():
    here = chess.Board("4k3/8/8/2b5/8/8/8/4K3 w - - 0 1")
    there = chess.Board("4k3/8/8/8/8/b7/3P4/4K3 w - - 0 1")
    assert describe_difference(here, there) == "steht der schwarze Läufer auf a3 statt auf c5 und dein Bauer noch auf d2"
    assert describe_difference(there, chess.Board("4k3/8/8/8/8/b7/8/4K3 w - - 0 1")) == "fehlt dein Bauer auf d2"


HERE, THERE = "4k3/8/8/2b5/8/8/3P4/R3K3 w - - 0 1", "4k3/8/8/8/1b6/8/3P4/R3K3 w - - 0 1"


def test_contrast_only_if_the_other_move_is_clearly_worse_here():
    me, other = card(fen=HERE, solution=["a1a8"]), card(id="b", fen=THERE, solution=["a1a4"])
    table = {epd(HERE): [Line(["a1a8"], 100)], epd(HERE, "a1a4"): [Line(["e8e7"], -70)]}
    assert contrast(me, [me, other], FakeEngine(table), 1) is None
    table[epd(HERE, "a1a4")] = [Line(["e8e7"], 150)]
    text = contrast(me, [me, other], FakeEngine(table), 1)
    assert text == ("In einer ähnlichen Karte steht der schwarze Läufer auf b4 statt auf c5: Dort ist 1.Ta4 richtig. "
                    "Spielst du das hier, dann steht nach 1…Ke7 Schwarz klar besser.")


def test_no_contrast_if_the_other_move_also_counts_as_solution():
    me, other = card(fen=HERE, solution=["a1a8"], playable=[["a1a4"]]), card(id="b", fen=THERE, solution=["a1a4"])
    table = {epd(HERE): [Line(["a1a8"], 100)], epd(HERE, "a1a4"): [Line(["e8e7"], 150)]}
    assert contrast(me, [me, other], FakeEngine(table), 1) is None


def line(id_: str, moves: str, **kw) -> Card:
    return card(id=id_, type="line", fen=chess.STARTING_FEN, solution=moves.split(), **kw)


def test_line_says_where_the_opponent_deviates_and_what_to_answer():
    a = line("a", "e2e4 e7e5 g1f3 b8c6 f1c4")
    b = line("b", "e2e4 e7e5 g1f3 g8f6 f3e5")
    text = explain_line_card(a, [a, b], FakeEngine({}), 1).text
    assert text == ("Statt 2…Sf6 spielt Schwarz hier 2…Sc6 und deckt den Bauern e5. Deine Antwort 3.Lc4 zielt auf den "
                    "schwachen Punkt f7 und entwickelt den Läufer.")


def test_line_from_blacks_side_starts_with_whites_move():
    a = line("a", "c7c6 d2d4 d7d5", setup_move="e2e4", side="black")
    b = line("b", "c7c6 b1c3 d7d5", setup_move="e2e4", side="black")
    assert explain_line_card(a, [a, b], FakeEngine({}), 1).text.startswith("Statt 2.Sc3 spielt Weiß hier 2.d4")


def test_tempting_move_is_read_from_old_and_new_texts():
    assert tempting_move("Die Falle: 4.Sxe5? sieht verlockend aus, aber …") == "Nxe5"
    assert tempting_move("11…Dxd4+? sieht verlockend aus, aber …") == "Qxd4+"
    assert tempting_move("Vorsicht, hier lauert eine Falle.") is None


def test_explain_pack_changes_nothing_but_the_text_and_prefers_handwritten_ones():
    cards = [line("a", "e2e4 e7e5 g1f3 b8c6 f1c4"), line("b", "e2e4 e7e5 g1f3 g8f6 f3e5")]
    pack = {"version": 4, "cards": [card_to_json(c) for c in cards]}
    copy = json.loads(json.dumps(pack))
    own = {"a": {"move": "e2e4", "text": "Von Hand."}, "b": {"move": "d2d4", "text": "Veraltet."}}
    new, _ = explain_pack(pack, FakeEngine({}), own, depth=1)
    assert pack == copy
    assert [c["explain"] for c in new["cards"]][0] == "Von Hand."
    assert "Veraltet" not in new["cards"][1]["explain"]
    strip = lambda p: [{k: v for k, v in c.items() if k not in ("explain", "explainParts", "mixup")} for c in p["cards"]]
    assert strip(new) == strip(pack)


def test_position_text_is_short_and_explains_the_trap():
    trap = card(type="trap_avoid", fen=BLACKBURNE, solution=["f3d4", "e5d4", "e1g1"])
    engine = FakeEngine({epd(BLACKBURNE): [Line(["f3d4"], 60)], epd(BLACKBURNE, "f3e5"): [Line(["d8g5"], 200)]})
    text = explain_position(trap, [trap], engine, "Nxe5", 1).text
    assert text.startswith("4.Sxd4 ")
    assert "4.Sxe5? sieht verlockend aus, aber dann kommt 4…Dg5! mit Doppelangriff" in text
    assert len(text) <= config.EXPLAIN_MAX_CHARS


def test_explain_command_rewrites_texts_and_keeps_the_index_moves(tmp_path):
    source = json.loads((Path(__file__).resolve().parents[2] / "app/public/packs/london-system-white.json").read_text())
    ids = [c for c in source["cards"] if c["type"] == "line"][:3]
    pack = {**source, "cards": [{**c, "explain": "alt"} for c in ids]}
    (tmp_path / "packs").mkdir()
    (tmp_path / "packs" / "london-system-white.json").write_text(json.dumps(pack))
    entry = Entry("london-system-white", "London System", "London System", "white")
    assert run_explain([entry], tmp_path / "packs", load_openings(), FakeEngine({}), [entry], tmp_path) == 0
    new = json.loads((tmp_path / "packs" / "london-system-white.json").read_text())
    assert [c["id"] for c in new["cards"]] == [c["id"] for c in ids]
    assert all(c["explain"] != "alt" for c in new["cards"])
    index = json.loads((tmp_path / "packs" / "index.json").read_text())
    assert index["entries"][0]["moves"]


def test_quiet_reasons_pin_to_the_queen_and_castling_out_of_a_pin():
    pin = chess.Board()
    for m in "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8b4 c2c3 b4a5".split():
        pin.push_uci(m)
    assert _position_reasons(pin, "c1g5") == ["fesselt den Springer f6 an die Dame d8"]
    castle = chess.Board()
    for m in "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 d7d6 d2d4 e5d4 c3d4 c5b4 b1c3 c8g4".split():
        castle.push_uci(m)
    assert _position_reasons(castle, "e1g1") == ["löst die Fesselung deines Springers c3"]


def board_after(moves: str) -> chess.Board:
    b = chess.Board()
    for m in moves.split():
        b.push_uci(m)
    return b


def test_reasons_for_quiet_developing_moves():
    assert _quiet_reasons(board_after("d2d4 d7d5 c2c4 c7c6 c4c5 g8f6 e2e3"), "c8f5")[0] == (
        "bringt den Läufer ins Freie, bevor der Bauer auf e6 ihn einsperrt")
    french = board_after("e2e4 e7e6 d2d4 d7d5 e4e5 b8c6 g1f3 f8e7")
    assert _quiet_reasons(french, "f1d3")[:2] == ["macht den Weg für die kurze Rochade frei",
                                                  "zielt auf h7 vor dem schwarzen Königsflügel"]
    assert _quiet_reasons(chess.Board(), "g1f3") == ["kontrolliert d4 und e5"]


def test_recapture_says_what_would_be_missing():
    a = line("a", "c7c6 d2d4 d7d5 e4d5 c6d5", setup_move="e2e4", side="black")
    b = line("b", "c7c6 d2d4 d7d5 e4e5 c8f5", setup_move="e2e4", side="black")
    assert "schlägt zurück, sonst fehlt dir ein Bauer" in explain_line_card(a, [a, b], FakeEngine({}), 1).text


# ---------- Teile: Warum / Was droht / Vorsicht / Was du davon hast, Vergleich getrennt ----------
def test_trap_text_is_split_into_why_and_caution():
    trap = card(type="trap_avoid", fen=BLACKBURNE, solution=["f3d4", "e5d4", "e1g1"])
    engine = FakeEngine({epd(BLACKBURNE): [Line(["f3d4"], 60)], epd(BLACKBURNE, "f3e5"): [Line(["d8g5"], 200)]})
    new = explain_position(trap, [trap], engine, "Nxe5", 1)
    assert new.parts["why"].startswith("4.Sxd4 ")
    assert new.parts["caution"].startswith("4.Sxe5? sieht verlockend aus, aber dann kommt 4…Dg5! mit Doppelangriff")
    assert "Richtig ist" not in new.parts["why"]
    assert new.text.startswith(new.parts["why"]) and new.parts["caution"] in new.text


def test_line_comparison_goes_to_mixup_not_into_the_text():
    a = line("a", "e2e4 e7e5 g1f3 b8c6 f1c4")
    b = line("b", "e2e4 e7e5 g1f3 g8f6 f3e5")
    new = explain_line_card(a, [a, b], FakeEngine({}), 1)
    assert new.mixup == "Nach 2…Sf6 spielst du dagegen 3.Sxe5."
    assert new.parts["why"] == ("Statt 2…Sf6 spielt Schwarz hier 2…Sc6 und deckt den Bauern e5. Deine Antwort 3.Lc4 zielt "
                                "auf den schwachen Punkt f7 und entwickelt den Läufer.")
    assert "Sxe5" not in new.text


def test_explain_pack_writes_parts_and_mixup_but_not_for_handwritten_texts():
    cards = [line("a", "e2e4 e7e5 g1f3 b8c6 f1c4"), line("b", "e2e4 e7e5 g1f3 g8f6 f3e5")]
    pack = {"version": 4, "cards": [card_to_json(c) for c in cards]}
    new, _ = explain_pack(pack, FakeEngine({}), {"b": {"move": "e2e4", "text": "Von Hand."}}, depth=1)
    a, b = new["cards"]
    assert a["explainParts"]["why"].startswith("Statt 2…Sf6") and a["mixup"].startswith("Nach 2…Sf6")
    assert set(a["explainParts"]) <= {"why", "threat", "caution", "gain"}
    assert b["explain"] == "Von Hand." and "explainParts" not in b and "mixup" not in b


def test_handwritten_parts_become_explain_parts_and_mixup():
    cards = [line("a", "e2e4 e7e5 g1f3 b8c6 f1c4")]
    pack = {"version": 4, "cards": [card_to_json(c) for c in cards]}
    own = {"a": {"move": "e2e4", "parts": {"why": "Kurz.", "gain": "Mehr Platz."}, "mixup": "Nicht verwechseln."}}
    new, _ = explain_pack(pack, FakeEngine({}), own, depth=1)
    a = new["cards"][0]
    assert a["explainParts"] == {"why": "Kurz.", "gain": "Mehr Platz."}
    assert a["explain"] == "Kurz. Mehr Platz." and a["mixup"] == "Nicht verwechseln."


def test_handwritten_tip_becomes_card_tip_but_stays_out_of_explain():
    cards = [line("a", "e2e4 e7e5 g1f3 b8c6 f1c4")]
    pack = {"version": 4, "cards": [card_to_json(c) for c in cards]}
    own = {"a": {"move": "e2e4", "tip": "Erst die Mitte, dann der Rest.", "parts": {"why": "Kurz."}}}
    new, _ = explain_pack(pack, FakeEngine({}), own, depth=1)
    a = new["cards"][0]
    assert a["tip"] == "Erst die Mitte, dann der Rest." and a["explain"] == "Kurz."
