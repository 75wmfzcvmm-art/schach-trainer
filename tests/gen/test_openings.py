import json

import pytest

from generator.openings import export_app_openings, find_opening, load_openings, variation_name

OPENINGS = load_openings()


def test_load_openings_parses_moves():
    italian = find_opening("Italian Game", OPENINGS)
    assert italian.moves == ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]
    assert italian.eco == "C50"


def test_find_opening_suggests_on_typo():
    with pytest.raises(ValueError, match="Italian Game"):
        find_opening("Italien Game", OPENINGS)


def test_variation_name_caro_kann_advance():
    assert variation_name("e2e4 c7c6 d2d4 d7d5 e4e5".split(), OPENINGS) == "Caro-Kann Defense: Advance Variation"


def test_variation_name_keeps_last_named_position():
    assert variation_name("e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 a2a3 a7a6".split(), OPENINGS).startswith("Caro-Kann Defense: Advance")


def test_export_app_openings(tmp_path):
    out = tmp_path / "openings.json"
    export_app_openings(out, OPENINGS)
    data = json.loads(out.read_text())
    assert len(data) > 3000
    assert {"eco", "name", "uci", "epd"} <= set(data[0])
