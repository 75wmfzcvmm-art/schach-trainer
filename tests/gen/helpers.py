"""Test-Helfer: Explorer-Stub und HTTP-Antworten."""
import chess

from generator.engine import FakeEngine, Line
from generator.explorer import MoveStat


def epd_after(*moves: str, fen: str = chess.STARTING_FEN) -> str:
    b = chess.Board(fen)
    for m in moves:
        b.push_uci(m)
    return b.epd()


def stats(*pairs: tuple[str, int]) -> list[MoveStat]:
    total = sum(n for _, n in pairs)
    return [MoveStat(u, n, 0, 0, n / total) for u, n in pairs]


class StubExplorer:
    """Antworten je (EPD, Datenbank); merkt sich Abfragen."""

    def __init__(self, table: dict[tuple[str, str], list[MoveStat]] | None = None):
        self.table = table or {}
        self.queries: list[tuple[str, str, tuple | None]] = []

    def moves(self, fen, db, ratings=None):
        epd = chess.Board(fen).epd()
        self.queries.append((epd, db, tuple(ratings) if ratings else None))
        return self.table.get((epd, db), [])


class FakeResponse:
    def __init__(self, status=200, body=None, text=""):
        self.status_code = status
        self._body = body if body is not None else {"moves": []}
        self.text = text

    def json(self):
        return self._body

    def raise_for_status(self):
        if self.status_code >= 400:
            raise RuntimeError(f"HTTP {self.status_code}")


__all__ = ["FakeEngine", "Line", "StubExplorer", "FakeResponse", "epd_after", "stats"]
