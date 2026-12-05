from pathlib import Path

from generator.invariants import check_card
from generator.motifs import fetch_histories, game_ref, motif_cards, opening_tag, select_puzzles
from tests.gen.helpers import FakeResponse

FIX = Path(__file__).parent / "fixtures"
NDJSON = (FIX / "games_export.ndjson").read_text()


class NdResponse(FakeResponse):
    def __init__(self, text, status=200):
        super().__init__(status=status)
        self.text = text


def test_opening_tag():
    assert opening_tag("Caro-Kann Defense: Advance Variation") == "Caro-Kann_Defense_Advance_Variation"
    assert opening_tag("Queen's Pawn Game: Accelerated London System") == "Queens_Pawn_Game_Accelerated_London_System"


def test_ply_from_game_url_anchor():
    assert game_ref("https://lichess.org/abc12345/black#34") == ("abc12345", 34)
    assert game_ref("https://lichess.org/game/abc12345#7") == ("abc12345", 7)


def test_select_filters_rating_ply_color_and_length():
    picked = select_puzzles(FIX / "puzzles_sample.csv", "Italian_Game", "black")
    assert [p.id for p in picked] == ["P1", "P5"]          # nach Beliebtheit, ohne P2 (Rating), P3 (Zug 21), P4 (1 Zug)
    assert select_puzzles(FIX / "puzzles_sample.csv", "Italian_Game", "white") == []


def test_fetch_batches_of_300():
    calls = []

    def post(url, data=None, headers=None, params=None, timeout=None):
        calls.append(data.split(","))
        return NdResponse(NDJSON)

    ids = [f"id{i:06d}" for i in range(650)]
    fetch_histories(ids, post=post, sleep=lambda s: None)
    assert [len(c) for c in calls] == [300, 300, 50]


def test_motif_history_reaches_puzzle_fen():
    puzzles = select_puzzles(FIX / "puzzles_sample.csv", "Italian_Game", "black")
    hist = fetch_histories(["AbCdEf12", "ZzZzZz99"], post=lambda *a, **k: NdResponse(NDJSON), sleep=lambda s: None)
    cards = motif_cards(puzzles, hist)
    assert len(cards) == 1                                     # P5: Partie passt nicht zur Stellung → verworfen
    c = cards[0]
    assert c.type == "motif" and c.side == "black" and c.setup_move == "f3e5"
    assert c.history == ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "c6d4"]
    assert c.source == "lichess-puzzle:P1"
    c.entry = "italian-game-black"
    assert check_card(c) == []


def test_truncated_zst_yields_rows_then_stops():
    puzzles = select_puzzles(FIX / "puzzles_truncated.csv.zst", "Italian_Game", "white", limit=1000)
    assert isinstance(puzzles, list)
