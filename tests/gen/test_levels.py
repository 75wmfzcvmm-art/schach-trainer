import json
from pathlib import Path

import chess

from generator import config
from generator.ids import line_id
from generator.invariants import check_pack
from generator.levels import add_levels
from generator.openings import load_openings

PACKS = Path(__file__).resolve().parents[2] / "app" / "public" / "packs"
OPENINGS = load_openings()


def load(slug):
    return json.loads((PACKS / f"{slug}.json").read_text())


def test_published_levels_are_complete_and_stable():
    for slug in config.LEVELS:
        pack = load(slug)
        assert check_pack(pack) == []
        assert add_levels(pack, OPENINGS) == pack, f"{slug}: erneut `explain` laufen lassen"
        level = {c["id"]: c["level"] for c in pack["cards"]}
        assert all(level[c["id"]] == level[c["baseId"]] for c in pack["cards"] if c["baseId"])
        first = [c for c in pack["cards"] if c["level"] == 1 and not c["baseId"]]
        traps = any(c["type"] == "trap_punish" and not c["baseId"] for c in pack["cards"])
        assert any(c["type"] == "trap_punish" for c in first) == traps
        assert all(c.get("tip") and c.get("explainParts") for c in first)


def test_every_published_opening_has_levels():
    assert {p.stem for p in PACKS.glob("*.json")} - {"index"} == set(config.LEVELS)


def test_openings_without_levels_stay_unchanged(monkeypatch):
    monkeypatch.setattr(config, "LEVELS", {})
    pack = load("london-system-white")
    assert add_levels(pack, OPENINGS) is pack


def test_black_short_lines_keep_the_first_white_move():
    for c in load("caro-kann-defense-black")["cards"]:
        if c["type"] == "line" and c["level"] == 1:
            assert c["setupMove"] and len(c["solution"]) <= 7 and c["fen"] == chess.STARTING_FEN
            assert c["id"] == line_id([c["setupMove"]] + c["solution"])
