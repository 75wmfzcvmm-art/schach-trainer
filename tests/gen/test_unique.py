"""Eine Stellung, eine Lösung: Regel, Auflösung und die veröffentlichten Pakete."""
import json
from pathlib import Path

import chess
import pytest

from generator.ids import card_id, line_id, task_epd
from generator.invariants import check_pack
from generator.model import Card, card_from_json, card_to_json
from generator.unique import CHOICES, WEAK, conflicts, load_choices, one_solution, own_steps, playable_conflicts, same_playable, unique_pack

PUBLIC = Path(__file__).resolve().parents[2] / "app" / "public"
PACKS = [p for p in sorted((PUBLIC / "packs").glob("*.json")) if p.name != "index.json"]


def _card(kind: str, moves: str, given: int = 0, **kw) -> Card:
    """`moves` in SAN ab der Grundstellung; die ersten `given` Halbzüge sind Vorgeschichte (der letzte: Vorzug)."""
    b, ucis = chess.Board(), []
    fens = [b.fen()]
    for san in moves.split():
        ucis.append(b.push_san(san).uci())
        fens.append(b.fen())
    history, setup = ucis[:max(given - 1, 0)], ucis[given - 1] if given else None
    fen, solution = fens[len(history)], ucis[given:]
    cid = line_id(ucis) if kind == "line" else card_id(kind, task_epd(fen, setup), solution[0])
    return Card(**{**dict(id=cid, type=kind, entry="e", opening_name="", variation="", fen=fen, side="white",
                          history=history, setup_move=setup, solution=solution, playable=[]), **kw})


LINE = _card("line", "e4 e5 Nf3 Nc6 Bc4")
AGAINST = _card("key_move", "e4 e5 Nc3 Nf6 f4", given=2)
LATER = _card("key_move", "e4 e5 Nf3 Nc6 Bb5 a6 Ba4", given=2, playable=[["d2d4"], ["f1c4", "d2d4"], ["b5c6"]])


def _moves(cards):
    return {c.id: c.solution for c in cards}


def test_card_against_the_line_goes():
    cards, report = one_solution([AGAINST, LINE], {})
    assert _moves(cards) == {LINE.id: LINE.solution}
    assert len(report) == 1


def test_later_contradiction_ends_the_card_with_the_valid_move_and_keeps_its_id():
    cards, _ = one_solution([LINE, LATER], {})
    kept = next(c for c in cards if c.id == LATER.id)
    assert kept.solution == ["g1f3", "b8c6", "f1c4"]
    assert kept.playable == [["d2d4"], ["d2d4"]]
    assert not conflicts(cards)


def test_every_card_accepts_the_same_second_moves_in_a_position():
    weak = {next(e for s, e, _ in own_steps(LINE) if s == 1): ["d2d4"]}
    cards = one_solution([LINE, LATER], {})[0]
    assert playable_conflicts(cards)
    line, later = same_playable(cards, weak)
    assert line.playable == [[], [], ["d2d4"]], "die Linie nimmt an, was die Karte annimmt"
    assert later.playable == [[], ["d2d4"]], "nachgemessen zu schwach: nirgends"
    assert not playable_conflicts([line, later])


def test_weak_second_moves_are_legal_and_nowhere_accepted():
    for slug in json.loads(WEAK.read_text()):
        weak = load_choices(slug, WEAK)
        for epd, moves in weak.items():
            assert all(chess.Move.from_uci(m) in chess.Board(f"{epd} 0 1").legal_moves for m in moves)
        for c in map(card_from_json, json.loads((PUBLIC / "packs" / f"{slug}.json").read_text())["cards"]):
            for i, epd, _ in own_steps(c):
                assert not set(c.playable[i] if i < len(c.playable) else []) & set(weak.get(epd, [])), c.id


def test_a_better_move_beats_the_line():
    epd = next(e for step, e, _ in own_steps(LINE) if step == 2)
    cards, _ = one_solution([LINE, LATER], {epd: "f1b5"})
    line = next(c for c in cards if c.type == "line")
    assert line.solution[-1] == "f1b5" and line.id == line_id(line.solution) != LINE.id
    assert line.explain is None, "der alte Text passt nicht mehr"
    assert next(c for c in cards if c.id == LATER.id).solution == LATER.solution


def test_base_card_beats_similar_card():
    base = _card("trap_avoid", "e4 e5 Nf3 Nc6 Bb5", given=2)
    similar = Card(**{**vars(AGAINST), "base_id": "andere"})
    other = Card(**{**vars(LATER), "id": "andere"})
    cards, _ = one_solution([similar, other, base], {})
    assert similar.id not in _moves(cards) and base.id in _moves(cards)


def test_similar_trick_card_goes_with_its_base():
    child = _card("key_move", "d4 d5 c4 e6 Nc3", given=2, base_id=AGAINST.id, works=False)
    cards, _ = one_solution([LINE, AGAINST, child], {})
    assert _moves(cards) == {LINE.id: LINE.solution}


def test_check_reports_contradictions():
    pack = json.loads(PACKS[0].read_text())
    c = next(card_from_json(c) for c in pack["cards"] if c["type"] == "trap_avoid")
    b = chess.Board(c.fen)
    if c.setup_move:
        b.push_uci(c.setup_move)
    first = next(m.uci() for m in b.legal_moves if m.uci() != c.solution[0])
    b.push_uci(first)
    reply = next(iter(b.legal_moves)).uci()
    b.push_uci(reply)
    bad = Card(**{**vars(c), "id": card_id(c.type, task_epd(c.fen, c.setup_move), first), "playable": [],
                  "solution": [first, reply, next(iter(b.legal_moves)).uci()]})
    errors = check_pack({**pack, "cards": [*pack["cards"], card_to_json(bad)]})
    assert any("verschiedene Lösungen" in e for e in errors), errors


@pytest.mark.parametrize("path", PACKS, ids=lambda p: p.stem)
def test_published_packs_have_one_solution_per_position(path):
    pack = json.loads(path.read_text())
    assert conflicts([card_from_json(c) for c in pack["cards"]]) == {}
    assert playable_conflicts([card_from_json(c) for c in pack["cards"]]) == {}
    assert unique_pack(pack) == (pack, []), "ein weiterer Lauf ändert nichts"


@pytest.mark.parametrize("path", PACKS, ids=lambda p: p.stem)
def test_motifs_do_not_contradict_the_pack(path):
    motifs = PUBLIC / "motifs" / path.name
    if not motifs.exists():
        pytest.skip("keine Motive")
    cards = [c for f in (path, motifs) for c in json.loads(f.read_text())["cards"]]
    assert conflicts([card_from_json(c) for c in cards]) == {}


def test_choices_are_legal_and_used():
    slugs = {p.stem for p in PACKS}
    choices = json.loads(CHOICES.read_text())
    assert set(choices) <= slugs
    for slug in choices:
        cards = [card_from_json(c) for c in json.loads((PUBLIC / "packs" / f"{slug}.json").read_text())["cards"]]
        valid = {epd: m for c in cards for _, epd, m in own_steps(c)}
        for epd, move in load_choices(slug).items():
            assert chess.Move.from_uci(move) in chess.Board(f"{epd} 0 1").legal_moves
            assert valid.get(epd) == move, f"{slug}: {epd} kommt nicht mehr vor"


@pytest.mark.parametrize("path", PACKS, ids=lambda p: p.stem)
def test_plans_do_not_contradict_the_cards(path):
    valid = {epd: m for c in json.loads(path.read_text())["cards"] for _, epd, m in own_steps(card_from_json(c))}
    for plan in json.loads((PUBLIC / "notes" / f"{path.stem}.variants.json").read_text())["mittelspiel"]:
        b = chess.Board()
        for m in plan["zuege"]:
            b.push_uci(m)
        if plan["pfeile"] and b.epd() in valid:
            assert valid[b.epd()] in plan["pfeile"], plan["id"]
