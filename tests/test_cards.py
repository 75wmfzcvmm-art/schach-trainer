from pathlib import Path
from generator.cards import Card, card_id, write_cards, read_cards

FEN_A = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3"
FEN_B = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 9"

def test_card_id_stable_across_move_counters():
    assert card_id(FEN_A, ["g8f6", "f3g5"]) == card_id(FEN_B, ["g8f6", "f3g5"])
    assert len(card_id(FEN_A, ["g8f6"])) == 12

def test_card_id_differs_by_solution():
    assert card_id(FEN_A, ["g8f6"]) != card_id(FEN_A, ["f8c5"])

def _card(t, works=True, base=None):
    return Card(id=card_id(FEN_A, ["g8f6"]) + t[:1], type=t, opening_eco="C50", opening_name="Italian Game",
                fen=FEN_A, side="black", setup_move=None, solution=["g8f6", "f3g5", "d7d5"], playable=["f8c5"],
                core_squares=["g8", "f6"], base_id=base, works=works, difficulty=1500, source="test")

def test_roundtrip_write_read(tmp_path: Path):
    cards = [_card("trap_punish"), _card("trap_avoid"), _card("key_move"), _card("motif", works=False, base="abc")]
    p = tmp_path / "x.cards.json"
    write_cards(cards, p)
    assert read_cards(p) == cards
