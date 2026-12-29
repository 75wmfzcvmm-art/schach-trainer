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
    for slug, own in config.LEVEL_OWN_MOVES.items():
        pack = load(slug)
        assert check_pack(pack) == []
        assert add_levels(pack, OPENINGS) == pack, f"{slug}: erneut `explain` laufen lassen"
        level = {c["id"]: c["level"] for c in pack["cards"]}
        assert all(level[c["id"]] == level[c["baseId"]] for c in pack["cards"] if c["baseId"])
        first = [c for c in pack["cards"] if c["level"] == 1 and not c["baseId"]]
        assert any(c["type"] == "trap_punish" for c in first)
        assert all(c.get("tip") and c.get("explainParts") for c in first)


def test_other_openings_stay_unchanged():
    pack = load("london-system-white")
    assert add_levels(pack, OPENINGS) is pack


def test_black_short_line_keeps_the_first_white_move(monkeypatch):
    monkeypatch.setitem(config.LEVEL_OWN_MOVES, "caro-kann-defense-black", 3)
    pack = load("caro-kann-defense-black")
    old = {c["id"] for c in pack["cards"]}
    out = add_levels(pack, OPENINGS)
    fresh = [c for c in out["cards"] if c["id"] not in old]
    assert fresh and check_pack({**out, "cards": out["cards"]}) == []
    for c in fresh:
        assert c["setupMove"] and len(c["solution"]) == 5 and c["fen"] == chess.STARTING_FEN
        assert c["id"] == line_id([c["setupMove"]] + c["solution"])
