"""Stockfish-Anbindung und eine Fake-Engine für Tests."""
from __future__ import annotations

import os
import shutil
from pathlib import Path
from typing import Protocol

import chess
import chess.engine

from . import config


class Engine(Protocol):
    def analyse(self, fen: str, multipv: int = 1, depth: int | None = None) -> list[tuple[str, int]]:
        """Züge (UCI) mit Bewertung in cp aus Sicht der Seite am Zug, absteigend."""


def score_to_cp(score: chess.engine.PovScore, turn: chess.Color) -> int:
    cp = score.pov(turn).score(mate_score=config.MATE_CP)
    return max(-config.MATE_CP, min(config.MATE_CP, cp))


def find_stockfish() -> Path:
    env = os.environ.get("STOCKFISH_PATH")
    candidates = [Path(env)] if env else []
    candidates.append(Path(__file__).resolve().parent.parent / "bin" / "stockfish")
    which = shutil.which("stockfish")
    if which:
        candidates.append(Path(which))
    for c in candidates:
        if c.is_file() and os.access(c, os.X_OK):
            return c
    raise FileNotFoundError(
        "Stockfish nicht gefunden. Lege das Programm unter bin/stockfish ab "
        "oder setze STOCKFISH_PATH (siehe README).")


class Stockfish:
    def __init__(self, path: Path, depth: int = config.DEPTH, threads: int | None = None, hash_mb: int = 256):
        self.depth = depth
        self._engine = chess.engine.SimpleEngine.popen_uci(str(path))
        self._engine.configure({"Threads": threads or max(1, (os.cpu_count() or 2) - 1), "Hash": hash_mb})
        self._cache: dict[tuple[str, int, int], list[tuple[str, int]]] = {}

    def analyse(self, fen: str, multipv: int = 1, depth: int | None = None) -> list[tuple[str, int]]:
        board = chess.Board(fen)
        d = depth or self.depth
        key = (board.epd(), multipv, d)
        if key not in self._cache:
            if board.is_game_over():
                self._cache[key] = []
            else:
                infos = self._engine.analyse(board, chess.engine.Limit(depth=d), multipv=multipv)
                res = [(i["pv"][0].uci(), score_to_cp(i["score"], board.turn)) for i in infos if i.get("pv")]
                self._cache[key] = sorted(res, key=lambda x: -x[1])
        return self._cache[key]

    def close(self) -> None:
        self._engine.quit()

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()


class FakeEngine:
    """Engine aus einer Tabelle {epd: [(uci, cp), ...]} – für Tests ohne Stockfish."""

    def __init__(self, table: dict[str, list[tuple[str, int]]]):
        self.table = table

    def analyse(self, fen: str, multipv: int = 1, depth: int | None = None) -> list[tuple[str, int]]:
        epd = chess.Board(fen).epd()
        if epd not in self.table:
            raise KeyError(f"FakeEngine kennt die Stellung nicht: {epd}")
        return sorted(self.table[epd], key=lambda x: -x[1])[:multipv]
