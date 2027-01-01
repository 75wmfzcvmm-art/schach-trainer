"""Handverlesene Linien ohne Lichess: fehlende Varianten und neue Eröffnungen aus `data/linien/<slug>.json`.

Format (Züge in deutscher Kurzschreibweise, ab der Grundstellung):
  {"fest": 3,                       Halbzüge, die die Eröffnung selbst ausmachen (dort gibt es kein „auch gut“)
   "quelle": "auswahl" | "zusatz",  „zusatz“ = weitere Variante einer fertigen Eröffnung, beginnt frühestens in Stufe 2
   "linien": ["1.e4 c5 2.c3 Sf6 3.e5 Sd5 4.d4", …],                         enden mit einem eigenen Zug
   "karten": [{"type": "trap_avoid", "bis": "1.e4 … 3…h6", "loesung": "4.d4 exd4 5.0-0"}, …],
   "trotzdem": ["1.e4 e5 2.f4"],                                            bewusst gewählte Züge, die über 0,5 schlechter sind (Gambits)
   "gruende": {"1.e4 c5 2.c3 Sf6": "greift den Bauern e4 an"}}               Handtext je Zug für die Notizen
Vorhandene Karten bleiben, wie sie sind: Widerspricht eine neue Linie dem Paket, ist das ein Fehler.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import chess

from . import config
from .engine import eval_after
from .ids import card_id, line_id, task_epd
from .model import Card, card_from_json
from .notes import move_note
from .openings import Opening, variation_name
from .unique import own_steps

SPECS = Path(__file__).resolve().parents[1] / "data" / "linien"
_DE = str.maketrans("KDTLS", "KQRBN")
_TOKEN = re.compile(r"\d+\s*(?:\.{1,3}|…)|[^\s]+")


def parse_moves(text: str) -> list[str]:
    """„1.e4 c5 2.Sf3“ → UCI-Züge ab der Grundstellung; unmögliche Züge sind ein Fehler."""
    board, out = chess.Board(), []
    for tok in _TOKEN.findall(re.sub(r"(\d+)\s*(\.{1,3}|…)", r"\1\2 ", text)):
        if re.fullmatch(r"\d+(\.{1,3}|…)", tok):
            continue
        san = tok.rstrip("!?").replace("0", "O")
        san = re.sub(r"^[KDTLS]", lambda m: m[0].translate(_DE), san)
        san = re.sub(r"=([DTLS])", lambda m: "=" + m[1].translate(_DE), san)
        try:
            out.append(board.push_san(san).uci())
        except ValueError as e:
            raise ValueError(f"Zug {tok} in „{text}“: {e}") from None
    return out


def load_spec(slug: str, folder: Path = SPECS) -> dict | None:
    path = folder / f"{slug}.json"
    return json.loads(path.read_text()) if path.exists() else None


def _named(c: Card, path: list[str], entry, openings: list[Opening]) -> Card:
    c.entry, c.opening_name = entry.slug, entry.name
    c.variation = variation_name(path, openings) or entry.name
    return c


def spec_cards(spec: dict, entry, openings: list[Opening]) -> list[Card]:
    """Die Karten der Datei, noch ohne Zweitzüge."""
    side, source, out = entry.color, spec.get("quelle", "auswahl"), {}
    for text in spec.get("linien", []):
        moves = parse_moves(text)
        setup, rest = (moves[0], moves[1:]) if side == "black" else (None, moves)
        c = Card(id=line_id(moves), type="line", entry="", opening_name="", variation="", fen=chess.STARTING_FEN, side=side,
                 history=[], setup_move=setup, solution=rest, source=source)
        out.setdefault(c.id, _named(c, moves, entry, openings))
    for raw in spec.get("karten", []):
        before, all_moves = parse_moves(raw["bis"]), parse_moves(f"{raw['bis']} {raw['loesung']}")
        board = chess.Board()
        for m in before[:-1]:
            board.push_uci(m)
        solution = all_moves[len(before):]
        c = Card(id=card_id(raw["type"], task_epd(board.fen(), before[-1]), solution[0]), type=raw["type"], entry="", opening_name="",
                 variation="", fen=board.fen(), side=side, history=before[:-1], setup_move=before[-1], solution=solution, source=source)
        out.setdefault(c.id, _named(c, before, entry, openings))
    return list(out.values())


def positions(cards: list[Card], known: set[str], fixed: int) -> dict[str, tuple[str, str]]:
    """Neue eigene Stellungen {EPD: (FEN, Zug)} nach den festen Anfangszügen."""
    out: dict[str, tuple[str, str]] = {}
    for c in cards:
        b = chess.Board(c.fen)
        ply = len(c.history)
        for m in ([c.setup_move] if c.setup_move else []) + c.solution:
            if b.turn == (chess.WHITE if c.side == "white" else chess.BLACK) and ply >= fixed and b.epd() not in known:
                out.setdefault(b.epd(), (b.fen(), m))
            b.push_uci(m)
            ply += 1
    return out


def _wanted(spec: dict) -> set[tuple[str, str]]:
    """(Stellung, Zug) der bewusst gewählten schwächeren Züge."""
    out = set()
    for text in spec.get("trotzdem", []):
        moves, b = parse_moves(text), chess.Board()
        for m in moves[:-1]:
            b.push_uci(m)
        out.add((b.epd(), moves[-1]))
    return out


def merge(pack: dict | None, cards: list[Card], spec: dict, engine, depth: int = config.DEPTH) -> tuple[list[Card], list[str]]:
    """Neue Karten mit Zweitzügen und Mängel: Widerspruch zum Paket oder ein Zug, der über `PLAYABLE_MARGIN_CP` schlechter ist."""
    old = [card_from_json(c) for c in pack["cards"]] if pack else []
    have = {c.id for c in old}
    cards = [c for c in cards if c.id not in have]
    move_of: dict[str, str] = {}
    also: dict[str, list[str]] = {}
    for c in old:
        for i, epd, m in own_steps(c):
            move_of.setdefault(epd, m)
            also.setdefault(epd, c.playable[i] if i < len(c.playable) else [])
    errors, fixed, wanted = [], spec.get("fest", 0), _wanted(spec)
    for epd, (fen, move) in positions(cards, set(move_of), fixed).items():
        lines = engine.analyse(fen, depth=depth, multipv=config.MULTIPV)
        best = lines[0].cp if lines else 0
        mine = next((l.cp for l in lines if l.moves[0] == move), None)
        if mine is None:
            mine = eval_after(fen, move, engine, depth)
        if best - mine > config.PLAYABLE_MARGIN_CP and (epd, move) not in wanted:
            errors.append(f"{fen}: {move} ist {(best - mine) / 100:.2f} schlechter als {lines[0].moves[0]}")
        also[epd] = [l.moves[0] for l in lines if l.moves[0] != move and best - l.cp <= config.PLAYABLE_MARGIN_CP]
    for c in cards:
        playable = []
        for _, epd, m in own_steps(c):
            if move_of.setdefault(epd, m) != m:
                errors.append(f"{c.id}: in {epd} gilt schon {move_of[epd]}, nicht {m}")
            playable.append([a for a in also.get(epd, []) if a != m])
        while playable and not playable[-1]:
            playable.pop()
        c.playable = playable
    return cards, errors


def merge_notes(notes: dict | None, slug: str, cards: list[Card], spec: dict) -> dict:
    """Notizen um die Züge der neuen Linien ergänzen; vorhandene Einträge bleiben."""
    notes = json.loads(json.dumps(notes)) if notes else {"version": 1, "entry": slug, "variations": [], "notes": {}}
    hand = {tuple(parse_moves(k)): v for k, v in spec.get("gruende", {}).items()}
    names = {v["name"] for v in notes["variations"]}
    for c in cards:
        if c.type != "line":
            continue
        moves = ([c.setup_move] if c.setup_move else []) + c.solution
        if c.variation not in names:
            names.add(c.variation)
            notes["variations"].append({"name": c.variation, "moves": moves})
        b = chess.Board(c.fen)
        for i, m in enumerate(moves):
            key = f"{b.epd()} {m}"
            if key not in notes["notes"]:
                note = move_note(b, m, moves[i + 1:])
                if why := hand.get(tuple(moves[:i + 1])):
                    note["why"] = why
                notes["notes"][key] = note
            b.push_uci(m)
    return notes
