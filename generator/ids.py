"""Stabile Karten-IDs (Design §7.1.6): SHA-1 über Typ, Aufgabenstellung und ersten eigenen Zug."""
import hashlib

import chess


def _sha(*parts: str) -> str:
    return hashlib.sha1("|".join(parts).encode()).hexdigest()[:12]


def task_epd(fen: str, setup_move: str | None) -> str:
    """EPD der Aufgabenstellung (nach setupMove); en passant nur, wenn wirklich möglich."""
    board = chess.Board(fen)
    if setup_move:
        board.push_uci(setup_move)
    return board.epd()


def card_id(card_type: str, epd: str, first_move: str) -> str:
    return _sha(card_type, epd, first_move)


def line_id(moves: list[str]) -> str:
    """Linie: alle Züge ab Grundstellung (Vorzug + Lösung)."""
    return _sha("line", *moves)


def mistake_id(epd: str) -> str:
    return _sha("my_mistake", epd)
