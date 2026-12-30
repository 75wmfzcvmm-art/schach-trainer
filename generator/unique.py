"""Eine Stellung, eine Lösung: In einem Paket verlangt jede Stellung überall denselben eigenen Zug.

Es gilt der Reihe nach: ein Eintrag in `data/repertoire.json` (deutlich besserer Zug oder Gleichstand), der Zug der
Linien, sonst der Zug der wichtigsten Karte (Grundkarte vor ähnlicher Karte, Falle vor Schlüsselzug).

Auch die Zweitzüge („auch gut“) gelten überall gleich: Was eine Karte in einer Stellung annimmt, nehmen alle an.
Ausnahmen (nachgemessen zu schwach) stehen in `data/nicht-auch-gut.json`.
"""
from __future__ import annotations

import json
from collections.abc import Iterator
from dataclasses import replace
from pathlib import Path

import chess

from .ids import line_id
from .model import Card, card_from_json, card_to_json

CHOICES = Path(__file__).resolve().parents[1] / "data" / "repertoire.json"
WEAK = CHOICES.with_name("nicht-auch-gut.json")
_RANK = {"trap_avoid": 0, "trap_punish": 0, "key_move": 1}


def load_choices(slug: str, path: Path = CHOICES) -> dict:
    return json.loads(path.read_text()).get(slug, {})


def own_steps(c: Card) -> Iterator[tuple[int, str, str]]:
    """(wievielter eigener Zug, Stellung davor als EPD, Zug) für jeden eigenen Zug der Karte."""
    b = chess.Board(c.fen)
    if c.setup_move:
        b.push_uci(c.setup_move)
    for i, m in enumerate(c.solution):
        if i % 2 == 0:
            yield i // 2, b.epd(), m
        b.push_uci(m)


def conflicts(cards: list[Card]) -> dict[str, dict[str, list[str]]]:
    """Stellungen mit mehr als einem verlangten Zug: {EPD: {Zug: [Karten-IDs]}}."""
    seen: dict[str, dict[str, list[str]]] = {}
    for c in cards:
        for _, epd, move in own_steps(c):
            seen.setdefault(epd, {}).setdefault(move, []).append(c.id)
    return {epd: moves for epd, moves in seen.items() if len(moves) > 1}


def _trim(playable: list[list[str]]) -> list[list[str]]:
    while playable and not playable[-1]:
        playable = playable[:-1]
    return playable


def _also_good(c: Card) -> list[list[str]]:
    """Zweitzüge je eigenem Zug, ohne den verlangten und auf volle Länge gebracht."""
    steps = [m for _, _, m in own_steps(c)]
    return [[p for p in (c.playable[i] if i < len(c.playable) else []) if p != m] for i, m in enumerate(steps)]


def playable_conflicts(cards: list[Card]) -> dict[str, dict[str, list[str]]]:
    """Stellungen, in denen Karten verschiedene Zweitzüge annehmen: {EPD: {"Züge": [Karten-IDs]}}."""
    seen: dict[str, dict[str, list[str]]] = {}
    for c in cards:
        for (_, epd, _), also in zip(own_steps(c), _also_good(c)):
            seen.setdefault(epd, {}).setdefault(" ".join(sorted(also)), []).append(c.id)
    return {epd: sets for epd, sets in seen.items() if len(sets) > 1}


def same_playable(cards: list[Card], weak: dict[str, list[str]]) -> list[Card]:
    """Alle Karten nehmen in derselben Stellung dieselben Zweitzüge an (Reihenfolge: zuerst gefunden)."""
    union: dict[str, dict[str, None]] = {}
    for c in cards:
        for (_, epd, _), also in zip(own_steps(c), _also_good(c)):
            union.setdefault(epd, {}).update(dict.fromkeys(m for m in also if m not in weak.get(epd, ())))
    return [replace(c, playable=_trim([list(union[epd]) for _, epd, _ in own_steps(c)])) for c in cards]


def _end_with(c: Card, step: int, move: str) -> Card:
    """Die Karte endet mit `move` als eigenem Zug Nummer `step` (ab 0)."""
    playable = c.playable[:step + 1]
    if len(playable) > step:
        playable = [*playable[:step], [m for m in playable[step] if m != move]]
    return replace(c, solution=[*c.solution[:2 * step], move], playable=_trim(playable))


def _cut_lines(cards: list[Card], choices: dict[str, str]) -> list[Card]:
    out: dict[str, Card] = {}
    for c in cards:
        if c.type == "line":
            hit = next(((s, choices[e]) for s, e, m in own_steps(c) if choices.get(e, m) != m), None)
            if hit:
                c = _end_with(c, *hit)
                # Andere Linie, andere Karte: Die alten Texte passen nicht mehr.
                c = replace(c, id=line_id(([c.setup_move] if c.setup_move else []) + c.solution),
                            explain=None, explain_parts=None, mixup=None, tip=None)
        out.setdefault(c.id, c)
    return list(out.values())


def one_solution(cards: list[Card], choices: dict[str, str]) -> tuple[list[Card], list[str]]:
    """Karten ohne Widersprüche und ein Bericht. IDs bleiben, außer bei Linien, die einen anderen Zug bekommen."""
    before = {c.id for c in cards}
    cards = _cut_lines(cards, choices)
    ranked = sorted(cards, key=lambda c: (c.type != "line", c.base_id is not None, _RANK.get(c.type, 2)))
    chosen = dict(choices)
    kept: dict[str, Card] = {}
    report = [f"{c.id}: neue Linie" for c in cards if c.id not in before]
    for c in ranked:
        hit = next(((s, chosen[e]) for s, e, m in own_steps(c) if chosen.get(e, m) != m), None)
        if hit and hit[0] == 0:
            report.append(f"{c.id}: entfernt – hier gilt {hit[1]}")
            continue
        if hit:
            report.append(f"{c.id}: endet jetzt mit {hit[1]}")
            c = _end_with(c, *hit)
        for _, epd, move in own_steps(c):
            chosen.setdefault(epd, move)
        kept[c.id] = c
    out = []
    for c in cards:
        c = kept.get(c.id)
        if c and c.base_id and c.base_id not in kept:
            if not c.works:
                report.append(f"{c.id}: entfernt – Grundkarte {c.base_id} fehlt")
                continue
            report.append(f"{c.id}: jetzt Grundkarte")
            c = replace(c, base_id=None)
        if c:
            out.append(c)
    return out, report


def unique_pack(pack: dict, choices: dict[str, str] | None = None) -> tuple[dict, list[str]]:
    choices = load_choices(pack["entry"]["slug"]) if choices is None else choices
    cards, report = one_solution([card_from_json(c) for c in pack["cards"]], choices)
    cards = same_playable(cards, load_choices(pack["entry"]["slug"], WEAK))
    return {**pack, "cards": [card_to_json(c) for c in cards]}, report
