"""Stockfish-Anbindung mit SQLite-Cache und eine Fake-Engine für Tests."""
from __future__ import annotations

import json
import os
import shutil
import sqlite3
from dataclasses import dataclass, field
from pathlib import Path
from typing import Protocol

import chess
import chess.engine

from . import config


@dataclass(frozen=True)
class Line:
    """Hauptvariante (UCI) und Bewertung in cp aus Sicht der Seite am Zug (Matt = ±(MATE_CP − Züge bis Matt))."""
    moves: list[str] = field(hash=False)
    cp: int = 0


class Engine(Protocol):
    def analyse(self, fen: str, depth: int, multipv: int = 1) -> list[Line]: ...


def find_stockfish() -> Path:
    env = os.environ.get("STOCKFISH_PATH")
    candidates = [Path(env)] if env else []
    candidates.append(Path(__file__).resolve().parents[1] / "bin" / "stockfish")
    if which := shutil.which("stockfish"):
        candidates.append(Path(which))
    for c in candidates:
        if c.is_file() and os.access(c, os.X_OK):
            return c
    raise FileNotFoundError("Stockfish nicht gefunden: bin/stockfish ablegen oder STOCKFISH_PATH setzen.")


def _cp(score: chess.engine.PovScore, turn: chess.Color) -> int:
    value = score.pov(turn).score(mate_score=config.MATE_CP)
    return max(-config.MATE_CP, min(config.MATE_CP, value))


class StockfishEngine:
    def __init__(self, path: Path | str, cache_path: Path | str, threads: int | None = None, hash_mb: int = 256):
        self._engine = chess.engine.SimpleEngine.popen_uci(str(path))
        self._engine.configure({"Threads": threads or max(1, (os.cpu_count() or 2) - 1), "Hash": hash_mb})
        self.version = self._engine.id.get("name", "stockfish")
        self.db = sqlite3.connect(str(cache_path))
        self.db.execute("CREATE TABLE IF NOT EXISTS analysis (key TEXT PRIMARY KEY, body TEXT)")

    def analyse(self, fen: str, depth: int, multipv: int = 1) -> list[Line]:
        board = chess.Board(fen)
        key = json.dumps([board.epd(), depth, multipv, self.version])
        row = self.db.execute("SELECT body FROM analysis WHERE key=?", (key,)).fetchone()
        if row:
            return [Line(m, cp) for m, cp in json.loads(row[0])]
        lines: list[Line] = []
        if not board.is_game_over():
            infos = self._engine.analyse(board, chess.engine.Limit(depth=depth, time=config.ENGINE_MAX_SECONDS), multipv=multipv)
            lines = [Line([m.uci() for m in i["pv"]], _cp(i["score"], board.turn)) for i in infos if i.get("pv")]
            lines.sort(key=lambda l: -l.cp)
        self.db.execute("INSERT OR REPLACE INTO analysis VALUES (?, ?)",
                        (key, json.dumps([[l.moves, l.cp] for l in lines])))
        self.db.commit()
        return lines

    def close(self) -> None:
        self._engine.quit()
        self.db.close()


def eval_after(fen: str, uci: str, engine: Engine, depth: int) -> int:
    """Bewertung nach `uci` aus Sicht der Seite, die gezogen hat."""
    board = chess.Board(fen)
    board.push_uci(uci)
    if board.is_checkmate():
        return config.MATE_CP
    if board.is_game_over():
        return 0
    lines = engine.analyse(board.fen(), depth=depth)
    return -lines[0].cp if lines else 0


class FakeEngine:
    """Feste Antworten je EPD; merkt sich (EPD, Tiefe) jedes Aufrufs."""

    def __init__(self, table: dict[str, list[Line]]):
        self.table = table
        self.calls: list[tuple[str, int]] = []
        self.multipvs: list[int] = []

    def analyse(self, fen: str, depth: int, multipv: int = 1) -> list[Line]:
        epd = chess.Board(fen).epd()
        self.calls.append((epd, depth))
        self.multipvs.append(multipv)
        return sorted(self.table.get(epd, []), key=lambda l: -l.cp)[:multipv]
