"""Stufen einer Reise: 1 Grundzüge (kurze Linien), 2 Varianten, 3 Tiefe. Einzelheiten: docs/produkt/reisen/konzept.md."""
from __future__ import annotations

from . import config
from .ids import line_id
from .model import Card, card_from_json, card_to_json
from .openings import Opening, variation_name


def last_move(c: Card) -> int:
    """Nummer des letzten eigenen Zugs, gezählt ab der Grundstellung."""
    return (len(c.history) + bool(c.setup_move) + len(c.solution) + 1) // 2


def short_lines(cards: list[Card], own_moves: int, openings: list[Opening]) -> list[Card]:
    """Die Anfänge der Linien mit `own_moves` eigenen Zügen, jeder nur einmal, soweit es sie noch nicht gibt."""
    known = {c.id for c in cards}
    out: dict[str, Card] = {}
    for c in cards:
        moves = c.solution[:2 * own_moves - 1]
        if c.type != "line" or len(moves) == len(c.solution) or c.source == config.EXTRA_SOURCE:
            continue
        path = ([c.setup_move] if c.setup_move else []) + moves
        cid = line_id(path)
        if cid in known or cid in out:
            continue
        out[cid] = Card(id=cid, type="line", entry=c.entry, opening_name=c.opening_name,
                        variation=variation_name(path, openings) or c.opening_name, fen=c.fen, side=c.side,
                        history=[], setup_move=c.setup_move, solution=moves, source=c.source)
    return list(out.values())


def _level(c: Card, own_moves: int, step: int) -> int:
    end = last_move(c) - (c.type != "line")
    level = 1 if end <= own_moves else 2 if end <= own_moves + step else 3
    # Nachgetragene Varianten halten Stufe 1 klein: dort bleiben die häufigsten Linien.
    return max(level, 2) if c.source == config.EXTRA_SOURCE else level


def _trim_first_level(bases: list[Card]) -> None:
    """Zu viele Karten in Stufe 1: späte Fallen und Kombinationen rücken in Stufe 2, die Linien und eine gewinnbare Falle bleiben."""
    first = [c for c in bases if c.level == 1]
    wins = sorted((c for c in first if c.type == "trap_punish"), key=lambda c: (len(c.solution), last_move(c), c.id))
    movable = sorted((c for c in first if c.type != "line" and c not in wins[:1]), key=lambda c: (last_move(c), c.id), reverse=True)
    for c in movable[:max(0, len(first) - config.FIRST_LEVEL_MAX)]:
        c.level = 2


def add_levels(pack: dict, openings: list[Opening]) -> dict:
    """Kurze Linien ergänzen und jeder Karte ihre Stufe geben; Eröffnungen ohne Eintrag in LEVELS bleiben gleich."""
    if pack["entry"]["slug"] not in config.LEVELS:
        return pack
    own_moves, step = config.LEVELS[pack["entry"]["slug"]]
    cards = [card_from_json(c) for c in pack["cards"]]
    cards = short_lines(cards, own_moves, openings) + cards
    bases = {c.id: c for c in cards if not c.base_id}
    for c in bases.values():
        c.level = _level(c, own_moves, step)
    # Der erste Tag braucht eine Falle, die man gewinnen kann.
    traps = [c for c in bases.values() if c.type == "trap_punish"]
    if traps and all(c.level > 1 for c in traps):
        min(traps, key=lambda c: (len(c.solution), last_move(c), c.id)).level = 1
    _trim_first_level(list(bases.values()))
    for c in cards:
        if c.base_id:
            c.level = bases[c.base_id].level
    return {**pack, "cards": [card_to_json(c) for c in cards]}
