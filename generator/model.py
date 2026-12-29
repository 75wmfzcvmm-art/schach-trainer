"""Kartenmodell, Spiegelbild von app/src/core/types.ts (JSON in camelCase)."""
from dataclasses import dataclass, field, fields

PACK_VERSION = 4

_CAMEL = {"opening_name": "openingName", "setup_move": "setupMove", "base_id": "baseId", "game_url": "gameUrl", "explain_parts": "explainParts"}
_SNAKE = {v: k for k, v in _CAMEL.items()}
_OPTIONAL = ("pattern", "game_url", "mistake", "explain", "themes", "rating", "explain_parts", "mixup", "tip", "level")


@dataclass
class Card:
    id: str
    type: str
    entry: str
    opening_name: str
    variation: str
    fen: str
    side: str
    history: list[str]
    setup_move: str | None
    solution: list[str]
    playable: list[list[str]] = field(default_factory=list)   # Alternativen je eigenem Zug (Index = eigener Zug)
    base_id: str | None = None
    works: bool = True
    source: str = ""
    pattern: str | None = None
    game_url: str | None = None
    mistake: dict | None = None
    explain: str | None = None       # Was ist hier die Falle/Idee? (ab Format v4)
    themes: list[str] | None = None
    rating: int | None = None
    explain_parts: dict | None = None   # Teile der Erklärung: why, threat, caution, gain
    mixup: str | None = None            # Vergleich mit einer ähnlichen Karte („Nicht verwechseln“)
    tip: str | None = None              # Merksatz wie von einem Trainer (Gambis Blase nach dem Lösen)
    level: int | None = None            # Stufe der Reise (1–3); fehlt bei Eröffnungen ohne Stufen


def card_to_json(card: Card) -> dict:
    out = {}
    for f in fields(card):
        value = getattr(card, f.name)
        if f.name in _OPTIONAL and value is None:
            continue
        out[_CAMEL.get(f.name, f.name)] = value
    return out


def card_from_json(data: dict) -> Card:
    return Card(**{_SNAKE.get(k, k): v for k, v in data.items()})
