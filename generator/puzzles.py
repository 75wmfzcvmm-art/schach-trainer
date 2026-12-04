"""Motiv-Karten aus der Lichess-Puzzle-Datenbank (CC0)."""
from __future__ import annotations

import csv
import heapq
import io
import sys
from collections import defaultdict
from pathlib import Path
from typing import Iterable, Iterator

import chess

from . import config
from .cards import Card, card_id, write_cards

FIELDS = ["PuzzleId", "FEN", "Moves", "Rating", "RatingDeviation", "Popularity", "NbPlays",
          "Themes", "GameUrl", "OpeningTags", "DailyDate"]


def _lines(path: Path) -> Iterator[str]:
    if str(path).endswith(".zst"):
        import zstandard
        with open(path, "rb") as f:
            reader = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f), encoding="utf-8")
            try:
                yield from reader
            except zstandard.ZstdError:
                print(f"Warnung: {path} ist unvollständig – lese nur den vorhandenen Teil.", file=sys.stderr)
    else:
        with open(path, encoding="utf-8") as f:
            yield from f


def iter_puzzles(path: Path) -> Iterator[dict]:
    """Liefert Zeilen als Dict; abgeschnittene letzte Zeilen werden übersprungen."""
    rows = csv.reader(_lines(path))
    header = next(rows, None)
    if header is None:
        return
    for row in rows:
        if len(row) < 10 or not row[2]:
            continue
        d = dict(zip(header, row))
        try:
            int(d["Rating"]), int(d["Popularity"])
            moves = d["Moves"].split()
            if not moves or len(moves[-1]) < 4:
                continue
        except (KeyError, ValueError):
            continue
        yield d


def own_moves(moves: list[str]) -> int:
    """Moves[0] ist der Gegnerzug; danach abwechselnd eigener/gegnerischer Zug."""
    return (len(moves) - 1 + 1) // 2


def family(tags: str) -> str | None:
    parts = tags.split()
    return parts[0] if parts else None


def puzzle_to_card(p: dict) -> Card | None:
    moves = p["Moves"].split()
    board = chess.Board(p["FEN"])
    try:
        board.push_uci(moves[0])
    except ValueError:
        return None
    side = "white" if board.turn == chess.WHITE else "black"
    fam = family(p.get("OpeningTags", "")) or ""
    solution = moves[1:]
    return Card(
        id=card_id(p["FEN"], moves), type="motif", opening_eco="", opening_name=fam.replace("_", " "),
        fen=p["FEN"], side=side, setup_move=moves[0], solution=solution, playable=[],
        core_squares=[], base_id=None, works=True, difficulty=int(p["Rating"]),
        source=f"lichess-puzzle:{p['PuzzleId']}",
        variation=(p.get("OpeningTags", "").split() or [""])[-1].replace("_", " "),
        game_url=p.get("GameUrl") or None,
    )


def _eligible(p: dict, opening_tag: str | None, rating: tuple[int, int]) -> bool:
    if own_moves(p["Moves"].split()) < config.MIN_OWN_MOVES:
        return False
    if opening_tag and opening_tag not in p.get("OpeningTags", "").split():
        return False
    return rating[0] <= int(p["Rating"]) <= rating[1]


def motif_cards(puzzles: Iterable[dict], opening_tag: str | None, rating: tuple[int, int], limit: int) -> list[Card]:
    picked = [p for p in puzzles if _eligible(p, opening_tag, rating)]
    picked.sort(key=lambda p: (-int(p["Popularity"]), -int(p.get("NbPlays", 0) or 0)))
    cards = []
    for p in picked:
        c = puzzle_to_card(p)
        if c:
            cards.append(c)
        if len(cards) >= limit:
            break
    return cards


def build_motif_packs(path: Path, out_dir: Path, per_family: int = 300) -> dict[str, int]:
    """Je Eröffnungsfamilie die beliebtesten Motiv-Aufgaben als eigene Datei (für die App)."""
    heaps: dict[str, list] = defaultdict(list)
    for i, p in enumerate(iter_puzzles(path)):
        fam = family(p.get("OpeningTags", ""))
        if not fam or own_moves(p["Moves"].split()) < config.MIN_OWN_MOVES:
            continue
        key = (int(p["Popularity"]), int(p.get("NbPlays", 0) or 0), i)
        h = heaps[fam]
        if len(h) < per_family:
            heapq.heappush(h, (key, p))
        elif key > h[0][0]:
            heapq.heapreplace(h, (key, p))
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    counts = {}
    for fam, h in heaps.items():
        cards = [c for _, p in sorted(h, reverse=True) if (c := puzzle_to_card(p))]
        write_cards(cards, out_dir / f"{fam}.json")
        counts[fam] = len(cards)
    return counts
