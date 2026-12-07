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
        "Nicht 3.d3 – der Bauer steht dann dem Läufer f1 auf dem Weg nach c4 im Weg."]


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
