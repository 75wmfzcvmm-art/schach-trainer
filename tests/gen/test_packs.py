import copy
import json
from pathlib import Path

from generator.cli import main, run_generate
from generator.ids import card_id, task_epd
from generator.invariants import Entry
from generator.model import card_from_json
from generator.openings import load_openings
from generator.packs import build_pack, update_index, write_pack

ROOT = Path(__file__).resolve().parents[2]
EXAMPLE = json.loads((ROOT / "schema/fixtures/example-pack.json").read_text())
ENTRY = Entry("italian-game-white", "Italian Game", "Italian Game", "white", True)
OPENINGS = load_openings()


def raw_cards():
    cards = [card_from_json(copy.deepcopy(d)) for d in EXAMPLE["cards"]]
    for c in cards:
        c.entry, c.opening_name, c.variation = "", "", ""
    return cards


def test_pack_fills_entry_and_variation():
    pack = build_pack(ENTRY, raw_cards(), OPENINGS)
    assert pack["entry"] == {"slug": "italian-game-white", "name": "Italian Game", "color": "white"}
    trap = pack["cards"][0]
    assert trap["entry"] == "italian-game-white" and trap["openingName"] == "Italian Game"
    assert trap["variation"] == "Italian Game: Blackburne-Kostić Gambit"


def test_pack_has_no_invalid_cards():
    cards = raw_cards()
    bad = copy.deepcopy(cards[0])
    bad.id = "000000000000"
    report: list[str] = []
    pack = build_pack(ENTRY, cards + [bad], OPENINGS, report)
    assert [c["id"] for c in pack["cards"]] == [cards[0].id, cards[1].id]
    assert any("000000000000" in r for r in report)


def test_pack_drops_duplicates_and_orphan_variants():
    cards = raw_cards()
    orphan = copy.deepcopy(cards[0])
    orphan.base_id = "ffffffffffff"
    pack = build_pack(ENTRY, cards + [copy.deepcopy(cards[0]), orphan], OPENINGS)
    assert len(pack["cards"]) == 2


def test_pack_always_discards_motif_cards():
    motif = copy.deepcopy(raw_cards()[0])
    motif.type = "motif"
    report: list[str] = []
    pack = build_pack(ENTRY, raw_cards() + [motif], OPENINGS, report)
    assert all(c["type"] != "motif" for c in pack["cards"])
    assert any("Motive werden separat erzeugt" in line for line in report)


def test_index_lists_counts_and_hash(tmp_path):
    write_pack(tmp_path, build_pack(ENTRY, raw_cards(), OPENINGS))
    other = Entry("slav-defense-black", "Slav Defense", "Slav Defense", "black", True)
    update_index(tmp_path, [ENTRY, other], OPENINGS)
    index = json.loads((tmp_path / "index.json").read_text())
    assert index["entries"][0]["moves"] == ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]
    assert index["entries"][1]["moves"] == ["d2d4", "d7d5", "c2c4", "c7c6"]
    assert index["version"] == 2
    first, second = index["entries"]
    assert first["counts"] == {"trap_punish": 1, "line": 1} and len(first["hash"]) == 64
    assert second["slug"] == "slav-defense-black" and second["hash"] == "" and second["counts"] == {}


def test_generate_continues_after_failed_entry(tmp_path):
    other = Entry("slav-defense-black", "Slav Defense", "Slav Defense", "black", True)

    def fake_generate(entry, **kw):
        if entry.slug == ENTRY.slug:
            raise RuntimeError("Lichess weg")
        return raw_cards()

    code = run_generate([ENTRY, other], tmp_path, OPENINGS, explorer=None, engine=None, generate=fake_generate)
    assert code == 3
    assert (tmp_path / "slav-defense-black.json").exists()
    assert not (tmp_path / "italian-game-white.json").exists()


def test_check_command_reports_violations(tmp_path, capsys):
    good = tmp_path / "good.json"
    good.write_text(json.dumps(EXAMPLE))
    assert main(["check", str(good)]) == 0
    assert "0 Verstöße" in capsys.readouterr().out
    bad = copy.deepcopy(EXAMPLE)
    bad["cards"][0]["id"] = "000000000000"
    path = tmp_path / "bad.json"
    path.write_text(json.dumps(bad))
    assert main(["check", str(path)]) == 1
    assert "000000000000" in capsys.readouterr().out


def test_list_command_selects_entries(capsys):
    assert main(["list", "--select", "repertoire"]) == 0
    assert len(json.loads(capsys.readouterr().out)) == 6
    assert main(["list", "--select", "slav-defense-black,unbekannt"]) == 0
    assert json.loads(capsys.readouterr().out) == ["slav-defense-black"]
    assert main(["list", "--select", "unbekannt"]) == 2


def test_zero_cards_are_not_published(tmp_path):
    write_pack(tmp_path, build_pack(ENTRY, raw_cards(), OPENINGS))
    before = (tmp_path / "italian-game-white.json").read_text()
    code = run_generate([ENTRY], tmp_path, OPENINGS, explorer=None, engine=None, generate=lambda entry, **kw: [])
    assert code == 3
    assert (tmp_path / "italian-game-white.json").read_text() == before


def test_interrupt_keeps_saved_cards(tmp_path):
    import pytest

    def gen(entry, save, **kw):
        save(raw_cards())
        raise KeyboardInterrupt

    with pytest.raises(KeyboardInterrupt):
        run_generate([ENTRY], tmp_path, OPENINGS, explorer=None, engine=None, generate=gen)
    assert len(json.loads((tmp_path / "italian-game-white.json").read_text())["cards"]) == 2


def test_pack_gives_every_card_an_explanation():
    pack = build_pack(ENTRY, raw_cards(), OPENINGS)
    assert pack["version"] == 4
    assert all(c.get("explain") for c in pack["cards"])


def test_key_move_borrows_the_trap_explanation_of_the_same_position():
    trap = raw_cards()[0]                       # Blackburne: 3…Sd4, Lösung 4.Sxd4
    key = copy.deepcopy(trap)
    key.type = "key_move"
    key.id = card_id("key_move", task_epd(key.fen, key.setup_move), key.solution[0])
    avoid = copy.deepcopy(trap)
    avoid.type = "trap_avoid"
    avoid.id = card_id("trap_avoid", task_epd(avoid.fen, avoid.setup_move), avoid.solution[0])
    avoid.explain = "Die Falle: 4.Sxe5? sieht verlockend aus, aber dann kommt 4…Dg5! mit Doppelangriff. Richtig ist 4.Sxd4."
    pack = build_pack(ENTRY, [key, avoid], OPENINGS)
    by_type = {c["type"]: c for c in pack["cards"]}
    assert by_type["key_move"]["explain"] == avoid.explain


def test_key_move_where_the_pattern_fails_keeps_its_own_explanation():
    trap = raw_cards()[0]
    key = copy.deepcopy(trap)
    key.type, key.works, key.pattern, key.base_id = "key_move", False, "Nxe5", trap.id
    key.id = card_id("key_move", task_epd(key.fen, key.setup_move), key.solution[0])
    avoid = copy.deepcopy(trap)
    avoid.type = "trap_avoid"
    avoid.id = card_id("trap_avoid", task_epd(avoid.fen, avoid.setup_move), avoid.solution[0])
    avoid.explain = "Die Falle: 4.Sxe5? sieht verlockend aus, aber dann kommt 4…Dg5! mit Doppelangriff. Richtig ist 4.Sxd4."
    pack = build_pack(ENTRY, [trap, key, avoid], OPENINGS)
    by_type = {c["type"]: c for c in pack["cards"]}
    assert by_type["key_move"]["explain"].startswith("Hier funktioniert 4.Sxe5 nicht.")


def test_key_move_sacrifice_text_is_not_replaced_by_a_trap_text():
    trap = raw_cards()[0]
    key = copy.deepcopy(trap)
    key.type = "key_move"
    key.id = card_id("key_move", task_epd(key.fen, key.setup_move), key.solution[0])
    sacrifice = "Der Schlüsselzug ist 4.Sxd4! – ein Springeropfer."
    key.explain = sacrifice
    avoid = copy.deepcopy(trap)
    avoid.type = "trap_avoid"
    avoid.id = card_id("trap_avoid", task_epd(avoid.fen, avoid.setup_move), avoid.solution[0])
    avoid.explain = "Die Falle: …"
    pack = build_pack(ENTRY, [key, avoid], OPENINGS)
    assert {c["type"]: c for c in pack["cards"]}["key_move"]["explain"] == sacrifice


def test_index_carries_a_check_value_of_the_notes_file(tmp_path):
    packs, notes = tmp_path / "packs", tmp_path / "notes"
    write_pack(packs, build_pack(ENTRY, raw_cards(), OPENINGS))
    notes.mkdir()
    (notes / "italian-game-white.json").write_text('{"version": 1}')
    other = Entry("slav-defense-black", "Slav Defense", "Slav Defense", "black", True)
    update_index(packs, [ENTRY, other], OPENINGS)
    first, second = json.loads((packs / "index.json").read_text())["entries"]
    assert len(first["notes"]) == 64 and "notes" not in second
