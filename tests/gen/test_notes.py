import chess
import pytest

from generator.engine import FakeEngine, Line
from generator.explorer import MoveStat
from generator.notes import move_note, reasons, warnings


def after(*moves: str) -> chess.Board:
    b = chess.Board()
    for m in moves:
        b.push_uci(m)
    return b


ITALIAN_BC5 = ("e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5")
FRIED = "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/3P4/PPP2PPP/RNBQK2R w KQkq - 0 7"
AFTER_ND4 = "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"


class FakeExplorer:
    def __init__(self, table: dict[str, list[tuple[str, float]]]):
        self.table = table

    def moves(self, fen, db, ratings=None):
        return [MoveStat(u, 1, 0, 0, share) for u, share in self.table.get(chess.Board(fen).epd(), [])]


def test_c3_prepares_d4():
    b = after(*ITALIAN_BC5)
    r = reasons(b, "c2c3", ["g8f6", "d2d4"], "f8c5")
    assert r[0] == "bereitet d4 vor" and len(r) <= 2
    assert move_note(b, "c2c3", ["g8f6", "d2d4"], "f8c5") == {"san": "4.c3", "why": " und ".join(r)}


def test_bishop_aims_at_the_weak_point_and_develops():
    r = reasons(after("e2e4", "e7e5", "g1f3", "b8c6"), "f1c4", [], "b8c6")
    assert "zielt auf den schwachen Punkt f7" in r and "entwickelt den Läufer" in r


def test_opponent_bishop_aims_at_f2():
    r = reasons(after("e2e4", "e7e5", "g1f3", "b8c6", "f1c4"), "f8c5", [], "f1c4")
    assert r == ["zielt auf den schwachen Punkt f2", "entwickelt den Läufer"]


def test_knight_defends_the_attacked_pawn():
    r = reasons(after("e2e4", "e7e5", "g1f3"), "b8c6", [], "g1f3")
    assert r == ["deckt den Bauern e5", "entwickelt den Springer"]


def test_e4_takes_the_centre_and_opens_the_bishop():
    assert reasons(chess.Board(), "e2e4", [], None) == ["besetzt das Zentrum", "öffnet dem Läufer f1 den Weg"]


def test_castling():
    assert reasons(after(*ITALIAN_BC5), "e1g1", [], "f8c5") == ["bringt den König mit der Rochade in Sicherheit"]


def test_recapture():
    b = after(*ITALIAN_BC5, "c2c3", "g8f6", "d2d4", "e5d4")
    assert reasons(b, "c3d4", [], "e5d4")[0] == "schlägt zurück"


def test_h3_takes_g4_from_the_bishop():
    assert "nimmt dem Läufer c8 das Feld g4" in reasons(after("e2e4", "e7e5", "g1f3", "d7d6"), "h2h3", [], "d7d6")


def test_a_knight_that_can_be_taken_attacks_nothing():
    r = reasons(chess.Board(FRIED), "g5f7", [], "f6d5")
    assert "schlägt den Bauern f7" in r
    assert not any("greift" in x for x in r)


def test_illegal_move_raises_instead_of_writing_nonsense():
    with pytest.raises(ValueError):
        move_note(chess.Board(), "e7e5", [], None)


def test_warning_when_a_pawn_blocks_the_bishops_way():
    b = after("e2e4", "e7e5", "g1f3", "b8c6")
    explorer = FakeExplorer({b.epd(): [("f1c4", 0.5), ("d2d3", 0.2)]})
    assert warnings(b, "f1c4", [], explorer, FakeEngine({}), depth=10) == [
        "Nicht 3.d3 – der Bauer stünde dann dem Läufer f1 im Weg, der hier nach c4 will."]


def test_warning_with_the_engine_refutation():
    b = chess.Board(AFTER_ND4)
    bad = b.copy()
    bad.push_uci("f3e5")
    engine = FakeEngine({b.epd(): [Line(["f3d4"], 20)], bad.epd(): [Line(["d8g5", "e5f7"], 300)]})
    explorer = FakeExplorer({b.epd(): [("f3d4", 0.5), ("f3e5", 0.3), ("b1c3", 0.01)]})
    w = warnings(b, "f3d4", [], explorer, engine, depth=10)
    assert len(w) == 1 and w[0].startswith("Nicht 4.Sxe5? – dann kommt 4…Dg5!")


def test_taking_after_a_plain_pawn_move_is_no_recapture():
    b = after(*ITALIAN_BC5, "c2c3", "g8f6", "d2d4")
    assert reasons(b, "e5d4", ["c3d4"], "d2d4")[0] == "schlägt den Bauern d4"


def test_only_pawn_moves_prepare_and_a_later_capture_is_nothing_to_prepare():
    future = ["f1c4", "f8c5", "c2c3", "g8f6", "d2d4", "e5d4"]
    assert reasons(after("e2e4", "e7e5", "g1f3"), "b8c6", future, "g1f3") == ["deckt den Bauern e5", "entwickelt den Springer"]
    assert reasons(after("e2e4", "e7e5"), "g1f3", ["b8c6", "f1c4", "f8c5", "c2c3", "g8f6", "d2d4"], "e7e5") == [
        "greift den Bauern e5 an", "entwickelt den Springer"]


FRENCH_C5 = ("e2e4", "e7e6", "d2d4", "d7d5", "e4e5", "c7c5")


def test_c5_controls_d4():
    assert reasons(after("e2e4"), "c7c5", [], "e2e4") == ["kontrolliert das Feld d4"]


def test_c3_covers_the_attacked_d4_pawn_even_if_the_queen_already_does():
    assert reasons(after(*FRENCH_C5), "c2c3", [], "c7c5") == ["deckt den Bauern d4"]


def test_second_attacker_raises_the_pressure():
    assert reasons(after(*FRENCH_C5, "c2c3"), "b8c6", [], "c2c3") == ["erhöht den Druck auf d4", "entwickelt den Springer"]


def test_two_covered_pawns_are_named_together():
    assert reasons(after(*FRENCH_C5, "c2c3", "b8c6"), "g1f3", [], "b8c6") == [
        "deckt die Bauern d4 und e5", "entwickelt den Springer"]


START = chess.STARTING_FEN


def line(solution, variation, setup=None):
    return {"type": "line", "fen": START, "setupMove": setup, "solution": solution, "variation": variation}


class RecordingExplorer(FakeExplorer):
    def __init__(self, table):
        super().__init__(table)
        self.note_calls = []

    def moves(self, fen, db, ratings=None):
        from generator import config
        if ratings == config.NOTE_RATINGS:
            self.note_calls.append(chess.Board(fen).turn)
        return super().moves(fen, db, ratings)


def test_build_notes_covers_every_move_and_orders_variations_by_frequency():
    from generator.notes import build_notes
    pack = {"entry": {"slug": "italian-game-white", "name": "Italian Game", "color": "white"}, "cards": [
        line(["e2e4", "e7e5", "g1f3", "g8f6", "f3e5"], "Russian Game"),
        line(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"], "Italian Game"),
        {"type": "key_move", "fen": START, "setupMove": None, "solution": ["e2e4"], "variation": "x"},
    ]}
    e4, nf3 = after("e2e4"), after("e2e4", "e7e5", "g1f3")
    explorer = RecordingExplorer({e4.epd(): [("e7e5", 0.5)], nf3.epd(): [("b8c6", 0.6), ("g8f6", 0.2)]})
    notes = build_notes(pack, explorer, FakeEngine({}), depth=10)
    assert notes["version"] == 1 and notes["entry"] == "italian-game-white"
    assert [v["name"] for v in notes["variations"]] == ["Italian Game", "Russian Game"]
    assert notes["variations"][0]["moves"] == ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]
    assert len(notes["notes"]) == 7
    assert notes["notes"][f"{chess.Board().epd()} e2e4"]["san"] == "1.e4"
    assert set(explorer.note_calls) == {chess.WHITE}          # Warnungen nur bei eigenen Zügen


def test_build_notes_for_black_starts_with_whites_first_move():
    from generator.notes import build_notes
    pack = {"entry": {"slug": "caro-kann-defense-black", "name": "Caro-Kann Defense", "color": "black"}, "cards": [
        line(["c7c6", "d2d4", "d7d5"], "Caro-Kann Defense", setup="e2e4")]}
    notes = build_notes(pack, RecordingExplorer({}), FakeEngine({}), depth=10)
    assert notes["variations"][0]["moves"] == ["e2e4", "c7c6", "d2d4", "d7d5"]
    assert notes["notes"][f"{after('e2e4').epd()} c7c6"] == {"san": "1…c6", "why": "bereitet d5 vor"}


def test_notes_command_writes_files_for_entries_with_a_pack_and_updates_the_index(tmp_path):
    import json
    from generator.cli import run_notes
    from generator.invariants import Entry
    from generator.openings import load_openings
    packs, out = tmp_path / "packs", tmp_path / "notes"
    packs.mkdir()
    italian = Entry("italian-game-white", "Italian Game", "Italian Game", "white", True)
    slav = Entry("slav-defense-black", "Slav Defense", "Slav Defense", "black", True)
    pack = {"version": 4, "generated": "x", "entry": {"slug": italian.slug, "name": "Italian Game", "color": "white"},
            "cards": [line(["e2e4", "e7e5", "g1f3"], "Italian Game")]}
    (packs / "italian-game-white.json").write_text(json.dumps(pack))
    code = run_notes([italian, slav], packs, out, load_openings(), FakeExplorer({}), FakeEngine({}), catalog=[italian, slav])
    assert code == 0
    assert (out / "italian-game-white.json").exists() and not (out / "slav-defense-black.json").exists()
    index = json.loads((packs / "index.json").read_text())
    assert len(index["entries"][0]["notes"]) == 64


def test_a_piece_that_is_simply_taken_back_is_not_lost():
    b = chess.Board(AFTER_ND4)
    bad = b.copy()
    bad.push_uci("c2c3")
    engine = FakeEngine({b.epd(): [Line(["f3d4"], 50)], bad.epd(): [Line(["d4f3", "d1f3"], 50)]})
    explorer = FakeExplorer({b.epd(): [("f3d4", 0.5), ("c2c3", 0.3)]})
    assert warnings(b, "f3d4", [], explorer, engine, depth=10) == [
        "Nicht 4.c3?! – Stockfish bewertet das um 1,0 Bauern schlechter."]


def test_only_pawns_and_knights_block_and_only_bishops_or_pawns_on_their_way():
    b = after("e2e4", "e7e5", "g1f3", "b8c6")
    explorer = FakeExplorer({b.epd(): [("f1c4", 0.5), ("d1e2", 0.2)]})
    assert warnings(b, "f1c4", [], explorer, FakeEngine({}), depth=10) == []
    b2 = after("e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "d2d3", "f8e7")
    explorer2 = FakeExplorer({b2.epd(): [("c1g5", 0.5), ("f3g5", 0.3)]})
    assert warnings(b2, "c1g5", [], explorer2, FakeEngine({}), depth=10) == []


def test_no_cover_for_a_pawn_whose_attacker_was_just_taken():
    r = reasons(after("e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "c6d4"), "f3d4", [], "c6d4")
    assert r == ["schlägt den Springer d4"]


def test_the_same_square_is_not_named_twice():
    b = after("e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "h7h6", "d2d4", "e5d4", "e1g1", "f8c5")
    r = reasons(b, "c2c3", [], "f8c5")
    assert sum("d4" in x for x in r) == 1


def test_h6_keeps_the_knight_away_from_f7():
    assert "nimmt dem Springer f3 das Feld g5" in reasons(after("e2e4", "e7e5", "g1f3", "b8c6", "f1c4"), "h7h6", [], "f1c4")


def test_blocking_a_check():
    b = after(*ITALIAN_BC5, "c2c3", "g8f6", "d2d4", "e5d4", "c3d4", "c5b4")
    assert reasons(b, "b1c3", [], "c5b4")[0] == "stellt sich dem Schach in den Weg"


def test_a_captured_piece_loses_no_square():
    fen = "r1bqk2r/pppp1ppp/2n2n2/4p3/2B1P3/2bP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6"
    assert not any(r.startswith("nimmt dem Läufer c3") for r in reasons(chess.Board(fen), "b2c3", []))


def test_no_pin_when_the_pinned_piece_simply_takes_back():
    # 6.Lxc6: Der Läufer d7 kann auf c6 zurückschlagen – das ist keine Fesselung, die man nennen sollte.
    b = chess.Board("r2qkbnr/pp1bpppp/2n5/1BPpP3/8/8/PPP2PPP/RNBQK1NR w KQkq - 0 6")
    assert not any("fesselt" in r for r in reasons(b, "b5c6", []))


def test_a_pawn_capture_later_is_not_blocked_by_a_piece_on_its_target():
    # Ein späteres Zurückschlagen exf6 wird nicht von einem eigenen Springer auf f6 „versperrt“.
    from generator.notes import _blocked
    b = after("d2d4", "d7d5", "c2c4")
    planned = [chess.Move.from_uci("e7e6"), chess.Move.from_uci("e7f6")]
    assert _blocked(b, chess.Move.from_uci("g8f6"), planned) is None
