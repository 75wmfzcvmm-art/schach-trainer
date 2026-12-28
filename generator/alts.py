"""Auch gute Züge: zweit- und drittbester Zug einer Karte mit einem kurzen Grund.

Ergebnis je Eröffnung: `app/public/notes/<slug>.alts.json` {version, slug, cards: {Karten-ID: [{step, move, equal, text}]}}.
`step` = der wievielte eigene Zug (ab 0). Die Karten selbst bleiben unverändert.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import chess

from . import config
from .engine import eval_after
from .explain import _task, san_de
from .model import Card, card_from_json
from .why import _generic, _null_threat, _why

ALTS_VERSION = 1
# Handtexte für Züge ohne automatisch belegbaren Grund: {"<EPD> <Zug>": Satz}
HAND = json.loads((Path(__file__).resolve().parents[1] / "data" / "alts.json").read_text())


def first_step(card: Card) -> int | None:
    """Der erste eigene Zug, zu dem es ähnlich gute Züge gibt."""
    return next((i for i, alts in enumerate(card.playable) if alts and 2 * i < len(card.solution)), None)


_SIMPLE = [
    (r"entwickelt den (Springer|Läufer|Turm)", r"bringt deinen \1 ins Spiel"),
    (r"entwickelt die Dame", "bringt deine Dame ins Spiel"),
    (r"bringt den (Springer|Läufer|Turm|Bauern) in Sicherheit", r"bringt deinen \1 in Sicherheit"),
    (r"bringt die Dame in Sicherheit", "bringt deine Dame in Sicherheit"),
    (r"bringt den König mit der Rochade in Sicherheit", "bringt deinen König in Sicherheit"),
    (r"bringt den König aus dem Schach", "bringt deinen König aus dem Schach"),
    (r"deckt den (Springer|Läufer|Turm|Bauern)", r"deckt deinen \1"),
    (r"deckt die Dame", "deckt deine Dame"),
    (r"deckt die Bauern", "deckt deine Bauern"),
    (r"(öffnet|macht) dem Läufer", r"\1 deinem Läufer"),
    (r"bringt den Läufer ins Freie", "bringt deinen Läufer ins Freie"),
    (r" zusätzlich$", " noch einmal"),
    (r"die Qualität", "einen Turm für eine kleinere Figur"),
]


def _simple(reason: str) -> str:
    """Einfache Worte und „dein“ für eigene Figuren."""
    for pattern, new in _SIMPLE:
        reason = re.sub(pattern, new, reason)
    return reason


def _two(why: list[str]) -> list[str]:
    """Höchstens zwei Gründe: Zurückschlagen zuerst, dieselbe eigene Figur nicht zweimal."""
    found = sorted((_simple(w) for w in why), key=lambda w: w != "schlägt zurück")[:2]
    if len(found) == 2 and all(w.startswith("bringt dein") for w in found):
        return [next((w for w in found if "Freie" in w), found[0])]
    return found


def _line(board: chess.Board, uci: str, pv: list[str], engine, depth: int) -> str | None:
    """Ein kurzer Satz, warum der Zug auch gut ist; ohne klaren Grund, wie es weitergeht."""
    san, raw = san_de(board, uci), _why(board, uci, pv[1:])
    why = _two(raw)
    if not any(not _generic(w) for w in raw):
        after = board.copy()
        after.push_uci(uci)
        threat = _null_threat(after, engine, depth) if not after.is_game_over() else None
        if threat:
            threat = _simple(threat).replace(" und gewinnt ", " und gewinnst ")
            text = f"{san} {why[0]}. Danach drohst du {threat}." if why else f"Nach {san} drohst du {threat}."
            if len(text) <= config.ALT_MAX_CHARS:
                return text
    if why:
        both = f"{san} {' und '.join(why)}."
        return both if len(both) <= config.ALT_MAX_CHARS else f"{san} {why[0]}."
    if len(pv) < 3:
        return None
    b = board.copy()
    b.push_uci(uci)
    reply = san_de(b, pv[1])
    b.push_uci(pv[1])
    return f"Nach {san} und {reply} spielst du {san_de(b, pv[2])}."


def _text(board: chess.Board, uci: str, pv: list[str], engine, depth: int) -> str | None:
    text = HAND.get(f"{board.epd()} {uci}") or _line(board, uci, pv, engine, depth)
    return text and text.replace("O-O-O", "0-0-0").replace("O-O", "0-0")      # wie in allen Texten der App


def card_alts(card: Card, engine, depth: int = config.ALT_DEPTH) -> tuple[list[dict], list[str]]:
    """Höchstens zwei weitere gute Züge, der beste zuerst, und die Züge ohne belegbaren Grund."""
    step = first_step(card)
    if card.type == "line" or not card.works or step is None:
        return [], []
    board = _task(card)
    for m in card.solution[:2 * step]:
        board.push_uci(m)
    mine, allowed = card.solution[2 * step], card.playable[step]
    lines = engine.analyse(board.fen(), depth=depth, multipv=config.MULTIPV)
    if not lines:
        return [], []
    # Zwei Messungen: alle Züge im Vergleich und jeder Zug einzeln. Nur was beide Male nah dran ist, zählt.
    def single(move: str) -> int:
        return eval_after(board.fen(), move, engine, depth)

    top, own_single = lines[0].cp, single(mine)
    own = next((l.cp for l in lines if l.moves[0] == mine), own_single)
    near = []
    for l in lines:
        move = l.moves[0]
        if move == mine or move not in allowed or top - l.cp > config.PLAYABLE_MARGIN_CP:
            continue
        gaps = (own - l.cp, own_single - single(move))
        if max(gaps) <= config.PLAYABLE_MARGIN_CP:
            near.append((sum(gaps) / 2, max(gaps), move, l.moves))
    out, weak = [], []
    for _, worst, move, pv in sorted(near, key=lambda n: n[0])[:config.ALT_MAX]:
        text = _text(board, move, pv, engine, config.EXPLAIN_DEPTH)
        if text is None:
            weak.append(move)
        else:
            out.append({"step": step, "move": move, "equal": worst <= config.ALT_EQUAL_CP, "text": text})
    return out, weak


def pack_alts(pack: dict, slug: str, engine) -> tuple[dict, dict[str, list[str]]]:
    cards, missing = {}, {}
    for raw in pack["cards"]:
        card = card_from_json(raw)
        found, weak = card_alts(card, engine)
        if found:
            cards[card.id] = found
        if weak:
            missing[card.id] = weak
    return {"version": ALTS_VERSION, "slug": slug, "cards": cards}, missing
