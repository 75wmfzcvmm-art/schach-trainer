"""Lichess-Eröffnungsliste (CC0): Namen, Zugfolgen, Variantennamen."""
from __future__ import annotations

import csv
import difflib
import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

import chess

DATA = Path(__file__).resolve().parents[1] / "data" / "openings"


@dataclass(frozen=True)
class Opening:
    eco: str
    name: str
    moves: list[str]
    epd: str

    def __hash__(self):
        return hash((self.eco, self.name, self.epd))


def load_openings(directory: Path | str = DATA) -> list[Opening]:
    out: list[Opening] = []
    for path in sorted(Path(directory).glob("*.tsv")):
        with path.open(newline="") as f:
            for row in csv.DictReader(f, delimiter="\t"):
                board = chess.Board()
                moves = []
                for tok in row["pgn"].split():
                    if tok.endswith("."):
                        continue
                    moves.append(board.push_san(tok).uci())
                out.append(Opening(row["eco"], row["name"], moves, board.epd()))
    return out


def find_opening(name: str, openings: list[Opening]) -> Opening:
    exact = [o for o in openings if o.name == name]
    if exact:
        return min(exact, key=lambda o: len(o.moves))
    names = sorted({o.name for o in openings})
    hint = ", ".join(difflib.get_close_matches(name, names, n=5, cutoff=0.5))
    raise ValueError(f"Eröffnung „{name}“ nicht gefunden." + (f" Meintest du: {hint}?" if hint else ""))


@lru_cache(maxsize=4)
def _names_by_epd(openings: tuple[Opening, ...]) -> dict[str, str]:
    table: dict[str, tuple[int, str]] = {}
    for o in openings:
        if o.epd not in table or len(o.moves) < table[o.epd][0]:
            table[o.epd] = (len(o.moves), o.name)
    return {epd: name for epd, (_, name) in table.items()}


def variation_name(history: list[str], openings: list[Opening]) -> str:
    names = _names_by_epd(tuple(openings))
    board = chess.Board()
    last = ""
    for m in history:
        board.push_uci(m)
        last = names.get(board.epd(), last)
    return last


def export_app_openings(path: Path | str, openings: list[Opening]) -> None:
    data = [{"eco": o.eco, "name": o.name, "uci": " ".join(o.moves), "epd": o.epd} for o in openings]
    Path(path).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
