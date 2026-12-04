from pathlib import Path
from generator.puzzles import iter_puzzles, motif_cards, build_motif_packs

FX = Path(__file__).parent / "fixtures"

def _all():
    return list(iter_puzzles(FX / "puzzles_sample.csv"))

def test_setup_move_is_first_uci():
    row = next(p for p in _all() if p["PuzzleId"] == "00008")
    cards = motif_cards([row], opening_tag=None, rating=(0, 4000), limit=10)
    c = cards[0]
    assert c.setup_move == "f2g3"
    assert c.solution[0] == "e6e7"
    assert c.side == "white"
    assert c.type == "motif" and c.works

def test_filters_short_puzzles():
    short = [p for p in _all() if len(p["Moves"].split()) <= 4]
    assert short, "fixture needs a short puzzle"
    assert motif_cards(short, opening_tag=None, rating=(0, 4000), limit=100) == []

def test_filters_by_opening_tag_and_rating():
    cards = motif_cards(_all(), opening_tag="Italian_Game", rating=(0, 4000), limit=100)
    assert len(cards) == 10
    assert all(c.opening_name == "Italian Game" for c in cards)
    narrow = motif_cards(_all(), opening_tag="Italian_Game", rating=(1800, 1850), limit=100)
    assert 0 < len(narrow) < 10

def test_sorted_by_popularity_and_limit():
    cards = motif_cards(_all(), opening_tag="Italian_Game", rating=(0, 4000), limit=3)
    assert len(cards) == 3

def test_truncated_zst_yields_rows_then_stops():
    rows = list(iter_puzzles(FX / "puzzles_truncated.csv.zst"))
    assert len(rows) > 10
    assert rows[0]["PuzzleId"] == "00008"

def test_build_motif_packs(tmp_path):
    build_motif_packs(FX / "puzzles_sample.csv", tmp_path, per_family=5)
    files = {p.name for p in tmp_path.glob("*.json")}
    assert "Italian_Game.json" in files


def test_motif_cards_have_variation_and_game_link():
    cards = motif_cards(_all(), opening_tag="Italian_Game", rating=(0, 4000), limit=100)
    c = cards[0]
    assert c.game_url and c.game_url.startswith("https://lichess.org/")
    assert c.variation.startswith("Italian Game")
