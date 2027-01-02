import json

import chess
import pytest

from generator import config
from generator.cli import run_linien
from generator.engine import FakeEngine, Line
from generator.invariants import Entry, check_pack
from generator.levels import add_levels
from generator.linien import merge, merge_notes, parse_moves, spec_cards
from generator.model import card_from_json, card_to_json
from generator.openings import load_openings

OPENINGS = load_openings()
WHITE = Entry("italian-game-white", "Italian Game", "Italian Game", "white")
BLACK = Entry("italian-game-black", "Italian Game", "Italian Game", "black")


class SameEngine:
    """Jeder legale Zug gleich gut; `worse` nennt Abzüge je Zug."""

    def __init__(self, worse=None):
        self.worse, self.calls, self.after = worse or {}, [], {}

    def analyse(self, fen, depth, multipv=1):
        b = chess.Board(fen)
        self.calls.append(b.epd())
        moves = sorted((m.uci() for m in b.legal_moves), key=lambda m: self.worse.get(m, 0))
        for m in moves:
            b.push_uci(m)
            self.after[b.epd()] = self.worse.get(m, 0)
            b.pop()
        bonus = self.after.get(b.epd(), 0)
        return [Line([m], bonus - self.worse.get(m, 0)) for m in moves[:multipv]]


def pack_of(entry, cards):
    return {"version": 4, "generated": "x", "entry": {"slug": entry.slug, "name": entry.name, "color": entry.color},
            "cards": [card_to_json(c) for c in cards]}


def test_german_moves_become_uci():
    assert parse_moves("1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.0-0") == ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "e1g1"]
    assert parse_moves("1. e4 e5 2.Dh5! Sc6 3…") == ["e2e4", "e7e5", "d1h5", "b8c6"]
    with pytest.raises(ValueError, match="Zug Sf6"):
        parse_moves("1.e4 e5 2.Sf6")


def test_lines_and_positions_become_cards_for_both_colours():
    spec = {"linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Le7 4.d4"],
            "karten": [{"type": "key_move", "bis": "1.e4 e5 2.Sf3 Sc6 3.Lc4 Le7", "loesung": "4.d4 d6 5.dxe5"}]}
    line, key = spec_cards(spec, WHITE, OPENINGS)
    assert (line.type, line.setup_move, len(line.solution), line.source) == ("line", None, 7, "auswahl")
    assert line.variation == "Italian Game: Hungarian Defense"
    assert (key.setup_move, key.solution, len(key.history)) == ("f8e7", ["d2d4", "d7d6", "d4e5"], 5)
    assert check_pack(pack_of(WHITE, [line, key])) == []
    black = spec_cards({"linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5"]}, BLACK, OPENINGS)[0]
    assert (black.setup_move, black.solution[0], black.side) == ("e2e4", "e7e5", "black")
    assert check_pack(pack_of(BLACK, [black])) == []


def test_good_second_moves_are_accepted_but_not_inside_the_opening_itself():
    spec = {"fest": 5, "linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Le7 4.d4"]}
    engine = SameEngine({m: 200 for m in ("a2a3", "a2a4", "b1a3", "b1c3", "b2b3", "b2b4")})
    cards, errors = merge(None, spec_cards(spec, WHITE, OPENINGS), spec, engine)
    assert errors == []
    assert cards[0].playable[:3] == [[], [], []] and "d2d4" not in cards[0].playable[3] and len(cards[0].playable[3]) >= 3
    assert len([e for e in engine.calls if " w " in e]) == 1


def test_a_clearly_weaker_move_is_an_error_unless_it_is_wanted():
    spec = {"linien": ["1.e4 e5 2.f4"]}
    engine = SameEngine({"f2f4": 90})
    _, errors = merge(None, spec_cards(spec, WHITE, OPENINGS), spec, engine)
    assert len(errors) == 1 and "f2f4 ist 0.90 schlechter" in errors[0]
    spec["trotzdem"] = ["1.e4 e5 2.f4"]
    assert merge(None, spec_cards(spec, WHITE, OPENINGS), spec, engine)[1] == []


def test_existing_cards_win_and_keep_their_second_moves():
    old = spec_cards({"linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3"]}, WHITE, OPENINGS)
    old[0].playable = [[], [], [], ["e1g1"]]
    pack = pack_of(WHITE, old)
    spec = {"linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d3", "1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.0-0"]}
    cards, errors = merge(pack, spec_cards(spec, WHITE, OPENINGS), spec, SameEngine())
    assert [e for e in errors if "gilt schon c2c3, nicht e1g1" in e]
    assert cards[0].playable[3] == ["e1g1"]
    assert pack["cards"][0]["playable"] == [[], [], [], ["e1g1"]]


def test_added_variations_start_in_level_two_and_get_no_short_line():
    spec = {"quelle": "zusatz", "linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Le7 4.d4 d6 5.dxe5 dxe5 6.Dxd8+"]}
    pack = add_levels(pack_of(WHITE, spec_cards(spec, WHITE, OPENINGS)), OPENINGS)
    assert [c["level"] for c in pack["cards"]] == [2]
    assert config.LEVELS[WHITE.slug][0] == 5


def test_notes_cover_every_move_and_keep_what_is_there():
    spec = {"linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Le7 4.d4"], "gruende": {"1.e4 e5 2.Sf3 Sc6 3.Lc4 Le7": "ist vorsichtig"}}
    cards = spec_cards(spec, WHITE, OPENINGS)
    first = f"{chess.Board().epd()} e2e4"
    before = {"version": 1, "entry": WHITE.slug, "variations": [], "notes": {first: {"san": "1.e4", "why": "alt"}}}
    notes = merge_notes(before, WHITE.slug, cards, spec)
    assert notes["notes"][first]["why"] == "alt" and len(notes["notes"]) == 7 and len(before["notes"]) == 1
    assert [n["why"] for n in notes["notes"].values() if n["san"] == "3…Le7"] == ["ist vorsichtig"]
    assert notes["variations"] == [{"name": "Italian Game: Hungarian Defense", "moves": cards[0].solution}]


def test_command_writes_pack_and_notes_or_nothing(tmp_path, capsys):
    specs, packs, notes, texts = (tmp_path / d for d in ("specs", "packs", "notes", "texts"))
    for d in (specs, packs, notes, texts):
        d.mkdir()
    spec = {"linien": ["1.e4 e5 2.Sf3 Sc6 3.Lc4 Le7 4.d4"]}
    (specs / "italian-game-white.json").write_text(json.dumps(spec))
    cid = spec_cards(spec, WHITE, OPENINGS)[0].id
    (texts / "italian-game-white.json").write_text(json.dumps({cid: {"move": "e2e4", "parts": {"why": "4.d4 öffnet die Mitte."}, "tip": "Mitte auf."}}))
    run = lambda engine: run_linien(WHITE, packs, notes, OPENINGS, engine, [WHITE], specs, texts)
    assert run(SameEngine({"d2d4": 300})) == 3
    assert not (packs / "italian-game-white.json").exists() and "schlechter" in capsys.readouterr().err
    assert run(SameEngine()) == 0
    pack = json.loads((packs / "italian-game-white.json").read_text())
    assert [c["id"] for c in pack["cards"]] == [cid] and check_pack(pack) == []
    assert json.loads((packs / "index.json").read_text())["entries"][0]["notes"]
    assert run(SameEngine()) == 0 and json.loads((packs / "italian-game-white.json").read_text()) == pack
