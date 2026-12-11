from pathlib import Path

from generator.invariants import check_card, check_pack
from generator.motifs import fetch_histories, game_ref, motif_cards, opening_tag, select_puzzles
from generator.cli import run_motifs
from generator.invariants import Entry
from generator.openings import load_openings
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
    assert [p.id for p in picked] == ["P1", "P5", "P2"]
    assert select_puzzles(FIX / "puzzles_sample.csv", "Italian_Game", "white") == []


def test_select_puzzles_distributes_bands_caps_each_and_sorts_by_rating(monkeypatch):
    import io
    import generator.motifs as motifs

    header = "PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags,DailyDate\n"
    template = "P{id},r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4,f3e5 d8g5 e5f7 g5g2 e5f7 g5g2,{rating},75,{pop},5000,advantage,https://lichess.org/AbCdEf12/black#7,Italian_Game,\n"
    ratings = [600, 799, 800, 800, 800, 999, 1000, 1199]
    rows = [template.format(id=i, rating=rating, pop=100 - i) for i, rating in enumerate(ratings, 1)]
    monkeypatch.setattr(motifs, "_lines", lambda _: iter(io.StringIO(header + "".join(rows))))
    monkeypatch.setattr(motifs.config, "MOTIF_BANDS", [(600, 799), (800, 999), (1000, 1199)])
    monkeypatch.setattr(motifs.config, "MOTIF_PER_BAND", 2)
    picked = motifs.select_puzzles("ignored.csv", "Italian_Game", "black")
    assert [p.id for p in picked] == ["P1", "P2", "P3", "P4", "P7", "P8"]
    assert [sum(lo <= p.rating <= hi for p in picked) for lo, hi in motifs.config.MOTIF_BANDS] == [2, 2, 2]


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
    assert c.themes == ["advantage"]
    assert c.rating == 1300
    c.entry = "italian-game-black"
    assert check_card(c) == []
    from generator.model import card_to_json
    assert card_to_json(c)["themes"] == ["advantage"]
    assert card_to_json(c)["rating"] == 1300


def test_truncated_zst_yields_rows_then_stops():
    puzzles = select_puzzles(FIX / "puzzles_truncated.csv.zst", "Italian_Game", "white")
    assert isinstance(puzzles, list)


def test_motifs_command_builds_separate_files_without_touching_packs(tmp_path, monkeypatch):
    import hashlib
    import json
    import generator.cli as cli

    packs = tmp_path / "packs"
    motifs = tmp_path / "motifs"
    packs.mkdir()
    existing = packs / "italian-game-black.json"
    existing.write_text('{"keep":true}')
    before = hashlib.sha256(existing.read_bytes()).hexdigest()
    monkeypatch.setattr(cli, "fetch_histories", lambda ids, **kwargs: {
        "AbCdEf12": ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "c6d4", "f3e5"]
    })
    entry = Entry("italian-game-black", "Italian Game", "Italian Game", "black", True)
    assert run_motifs([entry], motifs, load_openings(), FIX / "puzzles_sample.csv", [entry]) == 0
    pack = json.loads((motifs / f"{entry.slug}.json").read_text())
    index = json.loads((motifs / "index.json").read_text())
    assert pack["version"] == 4 and len(pack["cards"]) == 1
    assert pack["cards"][0]["entry"] == entry.slug and pack["cards"][0]["explain"]
    assert pack["cards"][0]["themes"] == ["advantage"]
    assert pack["cards"][0]["rating"] == 1300
    assert check_pack(pack) == []
    assert index[entry.slug]["count"] == 1 and len(index[entry.slug]["hash"]) == 64
    assert hashlib.sha256(existing.read_bytes()).hexdigest() == before
    assert sorted(p.name for p in packs.iterdir()) == [existing.name]
