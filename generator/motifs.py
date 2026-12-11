"""Motive aus der Lichess-Puzzle-Datenbank, mit Vorspiel aus der Lichess-Partie (Design §7.8)."""
from __future__ import annotations

import csv
import io
import json
import re
import sys
import time
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Iterator

import chess
import requests

from . import config
from .ids import card_id, task_epd
from .model import Card

EXPORT_URL = "https://lichess.org/api/games/export/_ids"
BATCH = 300
_REF = re.compile(r"lichess\.org/(?:game/)?([A-Za-z0-9]{8})(?:/(?:white|black))?(?:#(\d+))?")


@dataclass(frozen=True)
class Puzzle:
    id: str
    fen: str
    moves: list[str]
    rating: int
    popularity: int
    game_id: str
    ply: int
    tags: tuple[str, ...]
    game_url: str
    themes: tuple[str, ...]


def opening_tag(name: str) -> str:
    """Schreibweise der Lichess-OpeningTags: ohne Akzente und Satzzeichen, Leerzeichen → _."""
    plain = unicodedata.normalize("NFD", name).encode("ascii", "ignore").decode()
    plain = re.sub(r"[':,.]", "", plain)
    return re.sub(r"\s+", "_", plain.strip())


def game_ref(url: str) -> tuple[str, int]:
    m = _REF.search(url)
    if not m:
        raise ValueError(f"Unbekannte Partie-Adresse: {url}")
    return m.group(1), int(m.group(2) or 0)


def _lines(path: Path) -> Iterator[str]:
    if str(path).endswith(".zst"):
        import zstandard
        with open(path, "rb") as f:
            reader = io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f), encoding="utf-8")
            try:
                yield from reader
            except zstandard.ZstdError:
                print(f"Warnung: {path} ist unvollständig.", file=sys.stderr)
    else:
        with open(path, encoding="utf-8") as f:
            yield from f


def select_puzzles(csv_path: Path | str, tag: str, color: str,
                   limit: int = config.MOTIF_MAX_PER_ENTRY) -> list[Puzzle]:
    candidates: list[Puzzle] = []
    candidate_ids: set[str] = set()
    for row in csv.DictReader(_lines(Path(csv_path))):
        try:
            tags = tuple((row.get("OpeningTags") or "").split())
            rating = int(row["Rating"])
            if tag not in tags:
                continue
            gid, ply = game_ref(row["GameUrl"])
            moves = row["Moves"].split()
        except (KeyError, ValueError):
            continue
        if not 0 < ply <= config.MOTIF_MAX_PLY or len(moves) < 2 or len(moves) % 2 != 0:
            continue
        solver = "black" if chess.Board(row["FEN"]).turn == chess.WHITE else "white"
        own = len(moves[1::2])
        if solver != color or not config.MIN_OWN_MOVES <= own <= config.MAX_OWN_MOVES:
            continue
        puzzle_id = row["PuzzleId"]
        if puzzle_id in candidate_ids:
            continue
        candidate_ids.add(puzzle_id)
        candidates.append(Puzzle(puzzle_id, row["FEN"], moves, rating, int(row["Popularity"]),
                                 gid, ply, tags, row["GameUrl"], tuple((row.get("Themes") or "").split())))
    lo, hi = config.MOTIF_RATING
    narrow = sorted((p for p in candidates if lo <= p.rating <= hi), key=lambda p: (-p.popularity, p.id))
    picked = narrow[:limit]
    if len(narrow) >= config.MOTIF_MIN_PER_ENTRY or len(picked) >= limit:
        return picked

    seen = {p.id for p in picked}
    for fallback_lo, fallback_hi in config.MOTIF_RATING_FALLBACK:
        expanded = sorted((p for p in candidates if fallback_lo <= p.rating <= fallback_hi and p.id not in seen),
                          key=lambda p: (-p.popularity, p.id))
        needed = min(limit - len(picked), max(0, config.MOTIF_MIN_PER_ENTRY - len(picked)))
        additions = expanded[:needed]
        picked.extend(additions)
        seen.update(p.id for p in additions)
        if len(picked) >= config.MOTIF_MIN_PER_ENTRY or len(picked) >= limit:
            break
    return picked


def fetch_histories(game_ids: list[str], post: Callable | None = None, sleep: Callable = time.sleep,
                    token: str | None = None) -> dict[str, list[str]]:
    post = post or requests.post
    headers = {"Accept": "application/x-ndjson"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    params = {"moves": "true", "clocks": "false", "evals": "false", "opening": "false"}
    out: dict[str, list[str]] = {}
    ids = list(dict.fromkeys(game_ids))
    for i in range(0, len(ids), BATCH):
        if i:
            sleep(1.0)
        batch = ids[i:i + BATCH]
        for attempt in range(2):
            resp = post(EXPORT_URL, data=",".join(batch), headers=headers, params=params, timeout=120)
            if resp.status_code == 429 and attempt == 0:
                sleep(60)
                continue
            resp.raise_for_status()
            break
        for line in resp.text.splitlines():
            if not line.strip():
                continue
            game = json.loads(line)
            if game.get("variant", "standard") != "standard" or game.get("initialFen"):
                continue
            board = chess.Board()
            try:
                out[game["id"]] = [board.push_san(s).uci() for s in game.get("moves", "").split()]
            except ValueError:
                continue
    return out


def motif_cards(puzzles: list[Puzzle], histories: dict[str, list[str]]) -> list[Card]:
    cards: dict[str, Card] = {}
    for p in puzzles:
        game = histories.get(p.game_id)
        if not game or len(game) < p.ply - 1:
            continue
        history = game[:p.ply - 1]
        board = chess.Board()
        for m in history:
            board.push_uci(m)
        if board.epd() != chess.Board(p.fen).epd():
            continue
        setup, solution = p.moves[0], p.moves[1:]
        side = "black" if chess.Board(p.fen).turn == chess.WHITE else "white"
        cid = card_id("motif", task_epd(p.fen, setup), solution[0])
        cards.setdefault(cid, Card(id=cid, type="motif", entry="", opening_name="", variation="", fen=p.fen,
                                   side=side, history=history, setup_move=setup, solution=solution,
                                   source=f"lichess-puzzle:{p.id}", game_url=p.game_url, themes=list(p.themes)))
    return list(cards.values())
