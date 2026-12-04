"""Kartenmodell, stabile IDs, JSON-Ein-/Ausgabe."""
from __future__ import annotations

import datetime as _dt
import hashlib
import json
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Literal

import chess

CardType = Literal["trap_punish", "trap_avoid", "key_move", "motif", "line"]
Side = Literal["white", "black"]


@dataclass
class Card:
    id: str
    type: CardType
    opening_eco: str
    opening_name: str
    fen: str
    side: Side
    setup_move: str | None
    solution: list[str]
    playable: list[str] = field(default_factory=list)
    core_squares: list[str] = field(default_factory=list)
    base_id: str | None = None
    works: bool = True
    difficulty: int = 1500
    source: str = ""
    history: list[str] = field(default_factory=list)   # Züge ab Grundstellung bis `fen`
    variation: str = ""                                  # genauer Variantenname
    game_url: str | None = None


def epd(fen: str) -> str:
    """Stellung ohne Zugzähler, damit Zugumstellungen gleich sind."""
    return chess.Board(fen).epd()


def card_id(fen: str, solution: list[str]) -> str:
    raw = epd(fen) + "|" + " ".join(solution)
    return hashlib.sha1(raw.encode()).hexdigest()[:12]


_TS_KEYS = {"opening_eco": "openingEco", "opening_name": "openingName", "setup_move": "setupMove",
            "core_squares": "coreSquares", "base_id": "baseId", "game_url": "gameUrl"}
_PY_KEYS = {v: k for k, v in _TS_KEYS.items()}


def _to_json(card: Card) -> dict:
    return {_TS_KEYS.get(k, k): v for k, v in asdict(card).items()}


def _from_json(d: dict) -> Card:
    return Card(**{_PY_KEYS.get(k, k): v for k, v in d.items()})


def write_cards(cards: list[Card], path: Path) -> None:
    data = {"version": 1, "generated": _dt.datetime.now().isoformat(timespec="seconds"),
            "cards": [_to_json(c) for c in cards]}
    Path(path).write_text(json.dumps(data, ensure_ascii=False, indent=1))


def read_cards(path: Path) -> list[Card]:
    data = json.loads(Path(path).read_text())
    if data.get("version") != 1:
        raise ValueError(f"Unbekannte Dateiversion: {data.get('version')}")
    return [_from_json(d) for d in data["cards"]]
