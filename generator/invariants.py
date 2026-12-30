"""Schach-Invarianten jeder Karte (Design §7.1) und Katalog."""
import json
import re
from dataclasses import dataclass
from pathlib import Path

import chess
import jsonschema

from . import config
from .ids import card_id, line_id, mistake_id, task_epd
from .model import Card, card_from_json
from .unique import conflicts, playable_conflicts

SCHEMA = json.loads((Path(__file__).resolve().parents[1] / "schema/pack.schema.json").read_text())


def _own_bounds(card_type: str) -> tuple[int, int]:
    if card_type == "line":
        return 1, config.MAX_LINE_OWN_MOVES
    if card_type == "my_mistake":
        return config.MIN_MISTAKE_OWN_MOVES, config.MAX_MISTAKE_OWN_MOVES
    return config.MIN_OWN_MOVES, config.MAX_OWN_MOVES


def expected_id(c: Card) -> str:
    epd = task_epd(c.fen, c.setup_move)
    if c.type == "line":
        return line_id(([c.setup_move] if c.setup_move else []) + c.solution)
    if c.type == "my_mistake":
        return mistake_id(epd)
    return card_id(c.type, epd, c.solution[0])


def check_card(c: Card) -> list[str]:
    errors: list[str] = []
    board = chess.Board()
    try:
        for m in c.history:
            if m not in {x.uci() for x in board.legal_moves}:
                return [f"{c.id}: Zugfolge enthält {m} (ungültige Schreibweise oder illegal)"]
            board.push_uci(m)
    except ValueError:
        return [f"{c.id}: Zugfolge enthält einen illegalen Zug"]
    try:
        target = chess.Board(c.fen)
    except ValueError:
        return [f"{c.id}: FEN ungültig"]
    if board.epd() != target.epd():
        errors.append(f"{c.id}: Zugfolge führt nicht zur Stellung")
    if c.type == "line" and (c.history or target.epd() != chess.Board().epd()):
        errors.append(f"{c.id}: Linie muss in der Grundstellung beginnen")
    try:
        if c.setup_move:
            target.push_uci(c.setup_move)
        task = target.copy()
        own_legal: list[set[str]] = []
        for i, m in enumerate(c.solution):
            if i % 2 == 0:
                own_legal.append({x.uci() for x in target.legal_moves})
            if m not in {x.uci() for x in target.legal_moves}:
                return errors + [f"{c.id}: Zug {m} in ungültiger Schreibweise oder illegal"]
            target.push_uci(m)
    except ValueError:
        return errors + [f"{c.id}: Lösung oder Vorzug illegal"]
    if (task.turn == chess.WHITE) != (c.side == "white"):
        errors.append(f"{c.id}: Farbe passt nicht zur Stellung")
    lo, hi = _own_bounds(c.type)
    own = len(c.solution[0::2])
    if not lo <= own <= hi:
        errors.append(f"{c.id}: {own} eigene Züge, erlaubt {lo}–{hi}")
    if len(c.solution) % 2 == 0:
        errors.append(f"{c.id}: Lösung muss mit einem eigenen Zug enden")
    if len(c.playable) > len(own_legal):
        errors.append(f"{c.id}: Alternativen für mehr Schritte als eigene Züge")
    for step, alts in enumerate(c.playable[:len(own_legal)]):
        for p in alts:
            if p not in own_legal[step] or p == c.solution[2 * step]:
                errors.append(f"{c.id}: Alternative {p} an Schritt {step + 1} ungültig")
    if not c.works and not c.base_id:
        errors.append(f"{c.id}: „geht nicht“ ohne Grundkarte")
    if c.type != "my_mistake" and not c.entry:
        errors.append(f"{c.id}: Katalog-Eintrag fehlt")
    if not errors and c.id != expected_id(c):
        errors.append(f"{c.id}: ID passt nicht zur Formel (erwartet {expected_id(c)})")
    return errors


def check_pack(pack: dict) -> list[str]:
    try:
        jsonschema.validate(pack, SCHEMA)
    except jsonschema.ValidationError as e:
        return [f"Schema: {e.message}"]
    errors: list[str] = []
    ids = [c["id"] for c in pack["cards"]]
    for dup in sorted({i for i in ids if ids.count(i) > 1}):
        errors.append(f"{dup}: Karte doppelt")
    known = set(ids)
    for d in pack["cards"]:
        if d["baseId"] and d["baseId"] not in known:
            errors.append(f"{d['id']}: Grundkarte {d['baseId']} fehlt im Paket")
        if d["entry"] != pack["entry"]["slug"]:
            errors.append(f"{d['id']}: gehört zu anderem Eintrag")
        errors.extend(check_card(card_from_json(d)))
    if not errors:
        for epd, moves in conflicts([card_from_json(d) for d in pack["cards"]]).items():
            errors.append(f"{epd}: gleiche Stellung, verschiedene Lösungen {moves}")
        for epd, sets in playable_conflicts([card_from_json(d) for d in pack["cards"]]).items():
            errors.append(f"{epd}: gleiche Stellung, verschiedene Zweitzüge {sets}")
    return errors


@dataclass(frozen=True)
class Entry:
    slug: str
    name: str
    opening: str
    color: str
    repertoire: bool = False


def slugify(name: str, color: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower().replace("'", "")).strip("-")
    return f"{base}-{color}"


def load_catalog(path: Path | str) -> list[Entry]:
    raw = json.loads(Path(path).read_text())
    return [Entry(slug=slugify(e["title"], e["color"]), name=e["title"], opening=e.get("opening", e["title"]),
                  color=e["color"], repertoire=bool(e.get("repertoire"))) for e in raw]
