from pathlib import Path
import pytest, chess
from generator.openings import load_openings, find_opening, export_openings_json

DIR = Path(__file__).parent.parent / "data" / "openings"

def test_load_counts():
    ops = load_openings(DIR)
    assert len(ops) > 3000

def test_italian_fen():
    op = find_opening(load_openings(DIR), "Italian Game")
    b = chess.Board()
    for m in ["e4", "e5", "Nf3", "Nc6", "Bc4"]:
        b.push_san(m)
    assert op.fen == b.fen()
    assert op.uci == ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]

def test_find_ambiguous_raises_with_suggestions():
    with pytest.raises(ValueError) as e:
        find_opening(load_openings(DIR), "Sicilian")
    assert "Sicilian Defense" in str(e.value)

def test_find_case_insensitive_unique_substring():
    assert find_opening(load_openings(DIR), "fried liver attack").name == "Italian Game: Two Knights Defense, Fried Liver Attack"

def test_export_json(tmp_path):
    import json
    p = tmp_path / "o.json"
    export_openings_json(load_openings(DIR), p)
    data = json.loads(p.read_text())
    names = {d["name"] for d in data}
    assert "Italian Game" in names and {"eco", "name", "uci", "fen"} <= set(data[0])


def test_variation_name_deepest_named_position():
    from generator.openings import named_positions, variation_name
    names = named_positions(load_openings(DIR))
    moves = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "f3g5"]
    assert variation_name(moves, names) == "Italian Game: Two Knights Defense, Knight Attack"
    assert variation_name(moves + ["h7h6"], names) == "Italian Game: Two Knights Defense, Knight Attack"
    assert variation_name([], names) == ""
