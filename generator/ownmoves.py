"""Welchen eigenen Zug soll man lernen? (Design §7.2)"""
import chess

from . import config


def _eval_after(fen: str, uci: str, engine, depth: int) -> int:
    board = chess.Board(fen)
    board.push_uci(uci)
    lines = engine.analyse(board.fen(), depth=depth)
    if not lines:  # Matt oder Patt nach dem Zug
        return config.MATE_CP if board.is_checkmate() else 0
    return -lines[0].cp


def choose_own_move(fen: str, explorer, engine, depth: int = config.DEPTH) -> str:
    """Meisterzug; sonst häufigster Zug starker Lichess-Spieler, wenn Stockfish zustimmt; sonst Stockfish."""
    masters = explorer.moves(fen, "masters")
    if masters:
        return masters[0].uci
    best = engine.analyse(fen, depth=depth)
    if not best:
        raise ValueError(f"Keine Züge in {fen}")
    strong = explorer.moves(fen, "lichess", ratings=config.STRONG_RATINGS)
    if strong:
        candidate = strong[0].uci
        if candidate == best[0].moves[0]:
            return candidate
        if best[0].cp - _eval_after(fen, candidate, engine, depth) <= config.PLAYABLE_MARGIN_CP:
            return candidate
    return best[0].moves[0]
