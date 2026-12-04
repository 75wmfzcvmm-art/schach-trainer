"""Lichess-Eröffnungsliste (chess-openings, CC0) laden und durchsuchen."""
from __future__ import annotations

import csv
import io
import json
from dataclasses import dataclass
from pathlib import Path

import chess
import chess.pgn


@dataclass
class Opening:
    eco: str
    name: str
    pgn: str
    uci: list[str]
    fen: str


def _parse(pgn: str) -> tuple[list[str], str]:
    game = chess.pgn.read_game(io.StringIO(pgn))
    board = game.board()
    uci = []
    for move in game.mainline_moves():
        uci.append(move.uci())
        board.push(move)
    return uci, board.fen()


def load_openings(directory: Path) -> list[Opening]:
    out: list[Opening] = []
    for path in sorted(Path(directory).glob("*.tsv")):
        with path.open(newline="") as f:
            for row in csv.DictReader(f, delimiter="\t"):
                uci, fen = _parse(row["pgn"])
                out.append(Opening(row["eco"], row["name"], row["pgn"], uci, fen))
    return out


def unique_by_name(openings: list[Opening]) -> list[Opening]:
    """Pro Name die kürzeste Zugfolge (Lichess-Konvention: eindeutige kürzeste Linie)."""
    best: dict[str, Opening] = {}
    for op in openings:
        if op.name not in best or len(op.uci) < len(best[op.name].uci):
            best[op.name] = op
    return list(best.values())


def find_opening(openings: list[Opening], query: str) -> Opening:
    ops = unique_by_name(openings)
    q = query.strip().lower()
    exact = [o for o in ops if o.name.lower() == q]
    if exact:
        return exact[0]
    hits = [o for o in ops if q in o.name.lower()]
    if len(hits) == 1:
        return hits[0]
    if not hits:
        words = q.split()
        hits = [o for o in ops if all(w in o.name.lower() for w in words)]
        if len(hits) == 1:
            return hits[0]
    hits.sort(key=lambda o: (len(o.name), o.name))
    if not hits:
        raise ValueError(f"Keine Eröffnung gefunden für „{query}“.")
    sugg = "\n  ".join(o.name for o in hits[:5])
    raise ValueError(f"„{query}“ ist nicht eindeutig ({len(hits)} Treffer). Meintest du:\n  {sugg}")


def export_openings_json(openings: list[Opening], path: Path) -> None:
    data = [{"eco": o.eco, "name": o.name, "uci": o.uci, "fen": o.fen}
            for o in sorted(unique_by_name(openings), key=lambda o: o.name)]
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))


def named_positions(openings: list[Opening]) -> dict[str, str]:
    """EPD → Name; bei mehreren Namen für eine Stellung gewinnt der längste (spezifischste)."""
    out: dict[str, str] = {}
    for o in openings:
        epd = chess.Board(o.fen).epd()
        if epd not in out or len(o.name) > len(out[epd]):
            out[epd] = o.name
    return out


def variation_name(moves: list[str], names: dict[str, str]) -> str:
    """Lichess-Methode: die zuletzt erreichte benannte Stellung entlang der Zugfolge."""
    board = chess.Board()
    found = names.get(board.epd(), "")
    for m in moves:
        board.push_uci(m)
        found = names.get(board.epd(), found)
    return found
