"""Auch gute Züge (notes/<slug>.alts.json): Regeln und die veröffentlichten Dateien."""
import json
from pathlib import Path

import chess
import pytest

from generator import config
from generator.alts import _simple, _two, card_alts
from generator.engine import FakeEngine, Line
from generator.explain import _task, san_de
from generator.model import Card, card_from_json

PUBLIC = Path(__file__).resolve().parents[2] / "app" / "public"
FILES = sorted((PUBLIC / "notes").glob("*.alts.json"))


def _card(**kw) -> Card:
    base = dict(id="x", type="key_move", entry="e", opening_name="", variation="", fen=chess.STARTING_FEN, side="white",
                history=[], setup_move=None, solution=["e2e4", "e7e5", "g1f3"], playable=[["d2d4", "c2c4", "g1f3"]])
    return Card(**{**base, **kw})


def _engine(*lines: tuple[str, int], single: dict[str, int] | None = None) -> FakeEngine:
    """`single`: abweichende Bewertung, wenn der Zug einzeln gerechnet wird."""
    table = {chess.Board().epd(): [Line([m], cp) for m, cp in lines]}
    for m, cp in lines:
        b = chess.Board()
        b.push_uci(m)
        table[b.epd()] = [Line(["a7a6"], -(single or {}).get(m, cp))]
    return FakeEngine(table)


def test_best_two_in_order_without_the_solution():
    alts, weak = card_alts(_card(), _engine(("e2e4", 40), ("c2c4", 35), ("d2d4", 20), ("g1f3", 15)))
    assert [(a["move"], a["equal"], a["step"]) for a in alts] == [("c2c4", True, 0), ("d2d4", False, 0)]
    assert weak == []


def test_clearly_worse_or_not_accepted_moves_are_left_out():
    alts, _ = card_alts(_card(), _engine(("e2e4", 90), ("d2d4", 30), ("b1c3", 85)))
    assert alts == []


def test_both_measurements_must_be_close():
    alts, _ = card_alts(_card(), _engine(("e2e4", 40), ("c2c4", 35), ("d2d4", 30), single={"c2c4": -40}))
    assert [a["move"] for a in alts] == ["d2d4"]


def test_line_cards_and_cards_without_alternatives_stay_empty():
    engine = _engine(("e2e4", 40), ("d2d4", 40))
    assert card_alts(_card(type="line"), engine) == ([], [])
    assert card_alts(_card(playable=[[]]), engine) == ([], [])


def test_simple_words():
    assert _simple("entwickelt den Springer") == "bringt deinen Springer ins Spiel"
    assert _simple("deckt den Bauern e4 zusätzlich") == "deckt deinen Bauern e4 noch einmal"
    assert _two(["entwickelt den Läufer", "bringt den Läufer in Sicherheit"]) == ["bringt deinen Läufer ins Spiel"]
    assert _two(["deckt den Bauern e4", "schlägt zurück"]) == ["schlägt zurück", "deckt deinen Bauern e4"]


@pytest.mark.parametrize("path", FILES, ids=lambda p: p.name)
def test_published_moves_fit_the_cards(path):
    data = json.loads(path.read_text())
    cards = {c["id"]: card_from_json(c) for c in json.loads((PUBLIC / "packs" / f"{data['slug']}.json").read_text())["cards"]}
    assert data["cards"]
    for cid, alts in data["cards"].items():
        card = cards[cid]
        assert 1 <= len(alts) <= config.ALT_MAX
        for a in alts:
            board = _task(card)
            for m in card.solution[:2 * a["step"]]:
                board.push_uci(m)
            assert a["move"] in card.playable[a["step"]] and a["move"] != card.solution[2 * a["step"]]
            assert san_de(board, a["move"]).replace("O", "0") in a["text"] and len(a["text"]) <= config.ALT_MAX_CHARS, a["text"]


def test_every_sentence_gives_a_reason():
    texts = [a["text"] for f in FILES for alts in json.loads(f.read_text())["cards"].values() for a in alts]
    assert [t for t in texts if t.startswith("Nach ") and "spielst du" in t] == []


def test_every_opening_has_a_file():
    assert len(FILES) == len([p for p in (PUBLIC / "packs").glob("*.json") if p.name != "index.json"])
