"""Mittelspiel-Pläne in notes/<slug>.variants.json und Merksätze in den Paketen: schachlich und formal stimmig."""
import json
from pathlib import Path

import chess
import pytest

PUBLIC = Path(__file__).resolve().parents[2] / "app" / "public"
INDEX = {e["slug"]: e for e in json.loads((PUBLIC / "packs" / "index.json").read_text())["entries"]}
FILES = sorted((PUBLIC / "notes").glob("*.variants.json"))
PLANS = [(f.name, p) for f in FILES for p in json.loads(f.read_text()).get("mittelspiel", [])]


def test_there_are_plans():
    assert any(name == "italian-game-white.variants.json" for name, _ in PLANS)


@pytest.mark.parametrize("name,plan", PLANS, ids=[f"{n}:{p['id']}" for n, p in PLANS])
def test_plan_is_legal_and_short(name, plan):
    data = json.loads((PUBLIC / "notes" / name).read_text())
    me = chess.WHITE if INDEX[data["slug"]]["color"] == "white" else chess.BLACK
    board = chess.Board()
    for m in plan["zuege"]:
        move = chess.Move.from_uci(m)
        assert move in board.legal_moves, f"{plan['id']}: {m} ist nicht legal"
        board.push(move)
    assert board.turn == me, f"{plan['id']}: in der Beispielstellung ist die eigene Seite am Zug"
    for m in plan["pfeile"]:
        assert chess.Move.from_uci(m) in board.legal_moves, f"{plan['id']}: Pfeil {m} ist kein legaler Zug"
    for sq in plan["ringe"]:
        chess.parse_square(sq)
    ids = {v["id"] for v in data["variants"]}
    assert set(plan["varianten"]) <= ids
    assert plan["titel"] and plan["merksatz"] and plan["text"]
    assert len(plan["merksatz"]) + len(plan["text"]) <= 150, "Gambis Blase bleibt kurz"


def test_each_variant_gets_two_to_four_plans():
    for f in FILES:
        data = json.loads(f.read_text())
        for v in data["variants"]:
            fit = [p for p in data.get("mittelspiel", []) if not p["varianten"] or v["id"] in p["varianten"]]
            assert len(fit) <= 4, f"{f.name}: {v['id']}"
            if data.get("mittelspiel"):
                assert len(fit) >= 2, f"{f.name}: {v['id']} braucht mindestens zwei Pläne"


def test_tips_are_short():
    for pack in (PUBLIC / "packs").glob("*.json"):
        if pack.name == "index.json":
            continue
        for c in json.loads(pack.read_text())["cards"]:
            assert len(c.get("tip") or "") <= 90, c["id"]
