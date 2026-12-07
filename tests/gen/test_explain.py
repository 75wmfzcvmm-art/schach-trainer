import chess

from generator.explain import explain_card, explain_key_move, explain_trap_avoid, explain_trap_punish, motif, san_de
from generator.model import Card

AFTER_ND4 = "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"   # 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4


def test_san_in_german_with_move_number():
    b = chess.Board(AFTER_ND4)
    assert san_de(b, chess.Move.from_uci("f3e5")) == "4.Sxe5"
    b.push_uci("f3e5")
    assert san_de(b, chess.Move.from_uci("d8g5")) == "4…Dg5"


def test_blackburne_refutation_is_a_double_attack():
    b = chess.Board(AFTER_ND4)
    b.push_uci("f3e5")
    assert motif(b, chess.Move.from_uci("d8g5")) == "Doppelangriff auf den Springer e5 und den Bauern g2"


def test_knight_fork_names_king_and_rook():
    b = chess.Board("r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1")
    assert motif(b, chess.Move.from_uci("b5c7")) == "Gabel gegen den König e8 und den Turm a8"


def test_discovered_attack():
    b = chess.Board("7k/7q/8/8/8/8/2N5/1B5K w - - 0 1")
    assert motif(b, chess.Move.from_uci("c2e3")) == "Abzugsangriff auf die Dame h7"


def test_mate_and_quiet_moves():
    mate = chess.Board("r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4")
    assert motif(mate, chess.Move.from_uci("h5f7")) == "Matt"
    assert motif(chess.Board(), chess.Move.from_uci("e2e4")) is None


def test_trap_avoid_text():
    text = explain_trap_avoid(AFTER_ND4, "f3e5", "d8g5", ["f3d4", "e5d4", "e1g1"])
    assert text == ("Die Falle: 4.Sxe5? sieht verlockend aus, aber dann kommt 4…Dg5! mit Doppelangriff "
                    "auf den Springer e5 und den Bauern g2. Richtig ist 4.Sxd4.")


def test_trap_punish_text_with_mate():
    before = "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3"
    assert explain_trap_punish(before, "g8f6", ["h5f7"]) == "Die Falle: Nach 3…Sf6? kommt 4.Dxf7# – Matt!"


def test_key_move_text_with_material_gain():
    text = explain_key_move("r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1", ["b5c7", "e8d7", "c7a8"])
    assert text == "Der Schlüsselzug ist 1.Sc7+ mit Gabel gegen den König e8 und den Turm a8. Am Ende gewinnst du einen Turm."


def test_every_card_type_gets_a_sentence():
    base = dict(id="x", entry="e", opening_name="Italian Game", variation="Italian Game", side="white", playable=[])
    line = Card(type="line", fen=chess.STARTING_FEN, history=[], setup_move=None,
                solution=["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"], **base)
    assert explain_card(line) == "Merke dir die Hauptlinie: 1.e4 e5 2.Sf3 Sc6 3.Lc4."
    fails = Card(type="trap_punish", fen=AFTER_ND4, history=[], setup_move=None, solution=["f3d4", "e5d4", "e1g1"],
                 works=False, pattern="f3e5", **base)
    assert explain_card(fails) == "Hier funktioniert 4.Sxe5 nicht. Richtig ist 4.Sxd4."


BASE = dict(id="x", entry="e", opening_name="Caro-Kann Defense", variation="Caro-Kann Defense", playable=[])


def test_line_that_starts_after_the_opponents_first_move():
    line = Card(type="line", fen=chess.STARTING_FEN, history=[], setup_move="e2e4", side="black",
                solution=["c7c6", "b1c3", "d7d5", "e4e5", "d5d4"], **BASE)
    assert explain_card(line) == "Merke dir die Hauptlinie: 1.e4 c6 2.Sc3 d5 3.e5 d4."


def test_pattern_in_san_as_stored_in_the_packs():
    fails = Card(type="trap_punish", fen=AFTER_ND4, history=[], setup_move=None, side="white",
                 solution=["f3d4", "e5d4", "e1g1"], works=False, pattern="Nxe5", **BASE)
    assert explain_card(fails) == "Hier funktioniert 4.Sxe5 nicht. Richtig ist 4.Sxd4."


# Zweispringerspiel, 6…Sxd5: 7.Sxf7 ist ein Opfer, keine Gabel – der König kann den Springer schlagen.
FRIED = "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/3P4/PPP2PPP/RNBQK2R w KQkq - 0 7"


def test_a_fork_by_a_piece_that_can_simply_be_taken_is_no_fork():
    assert motif(chess.Board(FRIED), chess.Move.from_uci("g5f7")) is None


def test_a_capture_that_is_recaptured_by_a_pawn_is_no_double_attack():
    b = chess.Board("r2qkbnr/pp2pppp/2n5/1B1p4/3P2b1/2N2N2/PPP2PPP/R1BQK2R b KQkq - 4 6")
    assert motif(b, chess.Move.from_uci("g4f3")) is None


def test_sacrifice_is_explained_as_such():
    text = explain_key_move(FRIED, ["g5f7", "e8f7", "d1f3", "f7e6"])
    assert text == ("Der Schlüsselzug ist 7.Sxf7! – ein Springeropfer. "
                    "Nach 7…Kxf7 8.Df3+ steht der schwarze König ungeschützt da.")


def test_trap_punished_by_a_sacrifice():
    before = "r1bqkb1r/ppp2ppp/2n2n2/3Pp1N1/2B5/3P4/PPP2PPP/RNBQK2R b KQkq - 0 6"
    assert explain_trap_punish(before, "f6d5", ["g5f7", "e8f7", "d1f3", "f7e6"]) == (
        "Die Falle: Nach 6…Sxd5? kommt 7.Sxf7! – ein Springeropfer. Nach 7…Kxf7 8.Df3+ steht der schwarze König ungeschützt da.")


def test_an_exchange_is_no_sacrifice():
    b = "rn2kbnr/pp3ppp/2p1p3/q2pP3/3P4/3Q1N2/PPPB1PPP/RN2K2R b KQkq - 2 7"
    assert explain_key_move(b, ["a5a6", "d3a6", "b8a6"]) == "Der Schlüsselzug ist 7…Da6."


def test_line_with_an_illegal_move_gets_no_text_instead_of_nonsense():
    bad = Card(type="line", fen=chess.STARTING_FEN, history=[], setup_move=None, side="black",
               solution=["c7c6", "g1f3", "d7d5"], **BASE)
    assert explain_card(bad) is None
