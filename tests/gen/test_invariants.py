import copy
import json
from pathlib import Path

from generator import config
from generator.invariants import check_card, check_pack, load_catalog, slugify
from generator.model import card_from_json

ROOT = Path(__file__).resolve().parents[2]
EXAMPLE = json.loads((ROOT / "schema/fixtures/example-pack.json").read_text())


def card(i=0, **changes):
    d = copy.deepcopy(EXAMPLE["cards"][i])
    d.update(changes)
    return card_from_json(d)


def test_example_cards_are_valid():
    assert check_card(card(0)) == []
    assert check_card(card(1)) == []
    assert check_pack(EXAMPLE) == []


def test_history_must_reach_fen():
    errors = check_card(card(0, history=["e2e4", "e7e5", "g1f3", "b8c6", "f1b5"]))
    assert any("Zugfolge" in e for e in errors)


def test_illegal_solution_move_rejected():
    errors = check_card(card(0, solution=["f3d4", "e5d4", "e1c1"]))
    assert any("illegal" in e for e in errors)


def test_own_move_count_bounds():
    assert any("eigene Züge" in e for e in check_card(card(0, solution=["f3d4"])))
    one_move_mistake = card(0, type="my_mistake", solution=["f3d4"])
    one_move_mistake.id = __import__("generator.ids", fromlist=["x"]).mistake_id(
        "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq -")
    assert check_card(one_move_mistake) == []
    long_line = card(1, solution="e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 a2a4 a7a5 "
                                 "f1e1 h7h6 h2h3 c8e6 b1d2 c5a7".split()[:-1])
    from generator.ids import line_id
    long_line.id = line_id(long_line.solution)
    assert config.MAX_LINE_OWN_MOVES == 10
    assert check_card(long_line) == []


def test_solution_must_end_with_own_move():
    errors = check_card(card(0, solution=["f3d4", "e5d4", "e1g1", "g8f6"]))
    assert any("eigenen Zug enden" in e for e in errors)


def test_id_must_match_formula():
    errors = check_card(card(0, id="000000000000"))
    assert any("ID" in e for e in errors)


def test_side_must_match_task_position():
    errors = check_card(card(0, side="black"))
    assert any("Farbe" in e for e in errors)


def test_pack_rejects_duplicate_ids_and_unknown_base():
    pack = copy.deepcopy(EXAMPLE)
    pack["cards"].append(copy.deepcopy(pack["cards"][0]))
    pack["cards"][1]["baseId"] = "ffffffffffff"
    errors = check_pack(pack)
    assert any("doppelt" in e for e in errors)
    assert any("Grundkarte" in e for e in errors)


def test_slugify():
    assert slugify("Queen's Gambit", "white") == "queens-gambit-white"
    assert slugify("Caro-Kann Defense: Advance Variation", "white") == "caro-kann-defense-advance-variation-white"


def test_catalog_has_16_entries_and_6_repertoire():
    entries = load_catalog(ROOT / "catalog.json")
    assert len(entries) == 16
    slugs = {e.slug for e in entries}
    for s in ["italian-game-white", "sicilian-defense-alapin-variation-white",
              "french-defense-advance-variation-white", "caro-kann-defense-advance-variation-white",
              "caro-kann-defense-black", "slav-defense-black"]:
        assert s in slugs
    london = next(e for e in entries if e.slug == "london-system-white")
    assert london.opening == "Queen's Pawn Game: Accelerated London System"
    assert sum(e.repertoire for e in entries) == 6


def test_castling_must_use_king_target_square():
    c = card(0, solution=["f3d4", "e5d4", "e1h1"])
    assert any("Schreibweise" in e for e in check_card(c))


def test_playable_must_be_legal_at_its_own_step():
    assert check_card(card(0, playable=[["d2d3"]])) == []
    assert any("Alternative" in e for e in check_card(card(0, playable=[[], [], ["d2d3"]])))   # mehr Schritte als eigene Züge
    assert any("Alternative" in e for e in check_card(card(0, playable=[["f3d4"]])))           # = Lösungszug
    assert any("Alternative" in e for e in check_card(card(0, playable=[["d1h5"]])))            # an Schritt 1 nicht legal
