import chess
from generator.engine import FakeEngine
from generator.explorer import MoveStat


def table_from_line(start_fen, steps):
    """steps: list of (moves_to_reach_from_start, [(uci, cp), ...])."""
    t = {}
    for path, evals in steps:
        b = chess.Board(start_fen)
        for m in path:
            b.push_uci(m)
        t[b.epd()] = evals
    return t


def fen_after(start_fen, path):
    b = chess.Board(start_fen)
    for m in path:
        b.push_uci(m)
    return b.fen()


class FakeExplorer:
    def __init__(self, table):
        self.table = table  # {(epd, source): [(uci, share)]}
        self.calls = 0

    def moves(self, fen, source, ratings=None, speeds=None):
        self.calls += 1
        rows = self.table.get((chess.Board(fen).epd(), source), [])
        return [MoveStat(u, int(s * 1000), s) for u, s in rows]
