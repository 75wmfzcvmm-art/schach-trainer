"""Schlüsselzüge: was Meister in Stellungen der Variante mit klarem Abstand am häufigsten spielen."""
from __future__ import annotations

import json
from pathlib import Path

import chess

from . import config
from .cards import Card, card_id
from .engine import Engine
from .openings import Opening
from .traps import Node, _color, eval_after


def load_overrides(path: Path = Path("keymoves.override.json")) -> dict[str, str]:
    """Eigene Schlüsselzüge: {epd: uci}. Fehlt die Datei, gibt es keine Überschreibungen."""
    p = Path(path)
    return json.loads(p.read_text()) if p.is_file() else {}


def find_key_move_cards(nodes: list[Node], engine: Engine, explorer, opening: Opening, side: str,
                        overrides: dict[str, str] | None = None) -> list[Card]:
    me = _color(side)
    overrides = overrides or {}
    cards: dict[str, Card] = {}
    for n in nodes:
        board = chess.Board(n.fen)
        if board.turn != me:
            continue
        best = engine.analyse(n.fen, multipv=5)
        if not best:
            continue
        evals = dict(best)
        top_cp = best[0][1]
        if board.epd() in overrides:
            key, source = overrides[board.epd()], "override"
        else:
            stats = explorer.moves(n.fen, "masters")
            if not stats or stats[0].share < config.KEY_SHARE_MIN:
                continue
            if len(stats) > 1 and stats[0].share < config.KEY_RATIO_MIN * stats[1].share:
                continue
            key, source = stats[0].uci, "masters"
            key_cp = evals[key] if key in evals else eval_after(n.fen, key, engine)
            if top_cp - key_cp > config.PLAYABLE_MARGIN_CP:
                continue
        playable = [u for u, cp in best if u != key and top_cp - cp <= config.PLAYABLE_MARGIN_CP]
        fen, setup = (n.parent_fen, n.last_move) if n.parent_fen else (n.fen, None)
        cid = card_id(fen, ([setup] if setup else []) + [key])
        cards.setdefault(cid, Card(
            id=cid, type="key_move", opening_eco=opening.eco, opening_name=opening.name, fen=fen,
            side=side, setup_move=setup, solution=[key], playable=playable, difficulty=1300, source=source,
            history=n.path[:-1] if n.parent_fen else n.path))
    return list(cards.values())
