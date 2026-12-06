import json
from pathlib import Path

import jsonschema

from generator.ids import card_id, line_id, mistake_id, task_epd
from generator.model import PACK_VERSION, Card, card_from_json, card_to_json

ROOT = Path(__file__).resolve().parents[2]
EXAMPLE = json.loads((ROOT / "schema/fixtures/example-pack.json").read_text())
SCHEMA = json.loads((ROOT / "schema/pack.schema.json").read_text())
EPD = "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq -"


def test_card_json_roundtrip():
    for d in EXAMPLE["cards"]:
        card = card_from_json(d)
        assert isinstance(card, Card)
        assert card_to_json(card) == d


def test_card_to_json_uses_camel_case_and_omits_empty_optionals():
    d = card_to_json(card_from_json(EXAMPLE["cards"][0]))
    assert "setupMove" in d and "openingName" in d and "baseId" in d
    assert "pattern" not in d and "mistake" not in d and "gameUrl" not in d


def test_example_pack_matches_schema():
    jsonschema.validate(EXAMPLE, SCHEMA)


def test_ids_known_values():
    assert card_id("trap_punish", EPD, "f3d4") == "9ccf0692ffca"
    assert line_id(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]) == "6a6d43047cac"
    assert mistake_id(EPD) == "2643a9f0d0a9"


def test_task_epd_applies_setup_move():
    fen = EXAMPLE["cards"][0]["fen"]
    assert task_epd(fen, "c6d4") == EPD
    assert task_epd(fen, None) == "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -"


def test_task_epd_drops_en_passant_without_capture():
    assert task_epd("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1", None) == \
        "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -"


def test_ids_stable_across_move_counters():
    a = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3"
    b = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 17"
    assert card_id("trap_punish", task_epd(a, "c6d4"), "f3d4") == card_id("trap_punish", task_epd(b, "c6d4"), "f3d4")


def test_explanation_travels_in_pack_format_v4():
    assert PACK_VERSION == 4
    c = Card(id="x", type="line", entry="e", opening_name="o", variation="v", fen="f", side="white",
             history=[], setup_move=None, solution=["e2e4"], explain="Merke dir die Hauptlinie: 1.e4.")
    data = card_to_json(c)
    assert data["explain"] == "Merke dir die Hauptlinie: 1.e4."
    assert card_from_json(data).explain == c.explain
    c.explain = None
    assert "explain" not in card_to_json(c)
