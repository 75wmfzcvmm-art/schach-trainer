"""Erklärtexte je Karte: Was ist hier die Falle bzw. die Idee?

Ein Motiv wird nur genannt, wenn es sicher erkannt ist (Gabel/Doppelangriff auf mindestens zwei lohnende
Ziele, Abzugsangriff, Fesselung gegen den König, Matt); sonst bleibt der Satz neutral. Züge in deutscher
Notation (S, L, T, D, K) mit Zugnummer.
"""
from __future__ import annotations

import chess

from .model import Card

VALUES = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 100}
_ACC = {chess.KING: "den König", chess.QUEEN: "die Dame", chess.ROOK: "den Turm", chess.BISHOP: "den Läufer",
        chess.KNIGHT: "den Springer", chess.PAWN: "den Bauern"}
_GEN = {chess.QUEEN: "der Dame", chess.ROOK: "des Turms", chess.BISHOP: "des Läufers", chess.KNIGHT: "des Springers"}
_DE = str.maketrans({"N": "S", "B": "L", "R": "T", "Q": "D"})
_SLIDERS = (chess.BISHOP, chess.ROOK, chess.QUEEN)


def san_de(board: chess.Board, move: chess.Move | str) -> str:
    move = chess.Move.from_uci(move) if isinstance(move, str) else move
    num = f"{board.fullmove_number}." if board.turn == chess.WHITE else f"{board.fullmove_number}…"
    return num + board.san(move).translate(_DE)


def _obj(sq: int, piece: chess.Piece) -> str:
    return f"{_ACC[piece.piece_type]} {chess.square_name(sq)}"


def _worth_attacking(after: chess.Board, sq: int, target: chess.Piece, attacker: chess.Piece) -> bool:
    """Lohnendes Ziel: König, ungedeckt oder wertvoller als der Angreifer."""
    if target.piece_type == chess.KING:
        return True
    return not after.is_attacked_by(target.color, sq) or VALUES[target.piece_type] > VALUES[attacker.piece_type]


def motif(board: chess.Board, move: chess.Move) -> str | None:
    me = board.turn
    after = board.copy()
    after.push(move)
    if after.is_checkmate():
        return "Matt"
    piece = after.piece_at(move.to_square)
    if piece is None:
        return None
    # Gabel / Doppelangriff durch die gezogene Figur
    targets = [(sq, p) for sq in after.attacks(move.to_square)
               if (p := after.piece_at(sq)) and p.color != me and _worth_attacking(after, sq, p, piece)]
    if len(targets) >= 2:
        targets.sort(key=lambda t: -VALUES[t[1].piece_type])
        (a, pa), (b, pb) = targets[:2]
        kind = "Gabel gegen" if piece.piece_type in (chess.KNIGHT, chess.PAWN) else "Doppelangriff auf"
        return f"{kind} {_obj(a, pa)} und {_obj(b, pb)}"
    # Abzugsangriff: eine andere eigene Langschrittlerin greift jetzt eine wertvolle Figur an
    for sq, p in after.piece_map().items():
        if p.color != me or p.piece_type not in _SLIDERS or sq in (move.to_square, move.from_square):
            continue
        new = after.attacks(sq) & ~board.attacks(sq)
        for t in new:
            tp = after.piece_at(t)
            if tp and tp.color != me and VALUES[tp.piece_type] >= 3 and _worth_attacking(after, t, tp, p):
                return f"Abzugsangriff auf {_obj(t, tp)}"
    # Fesselung: die gezogene Figur fesselt eine gegnerische Figur an ihren König
    if piece.piece_type in _SLIDERS:
        for sq, p in after.piece_map().items():
            if p.color == me or p.piece_type in (chess.KING, chess.PAWN):
                continue
            if after.is_pinned(p.color, sq) and not board.is_pinned(p.color, sq) and move.to_square in after.pin(p.color, sq):
                return f"Fesselung {_GEN[p.piece_type]} {chess.square_name(sq)}"
    return None


def _material(board: chess.Board, color: chess.Color) -> int:
    return sum(VALUES[p.piece_type] for p in board.piece_map().values() if p.color == color and p.piece_type != chess.KING)


def gain(board: chess.Board, moves: list[str], me: chess.Color) -> str | None:
    b = board.copy()
    start = _material(b, me) - _material(b, not me)
    for m in moves:
        b.push_uci(m)
    if b.is_checkmate():
        return "setzt du matt"
    d = _material(b, me) - _material(b, not me) - start
    for limit, text in ((9, "gewinnst du die Dame"), (5, "gewinnst du einen Turm"), (3, "gewinnst du eine Figur"),
                        (2, "gewinnst du zwei Bauern"), (1, "gewinnst du einen Bauern")):
        if d >= limit:
            return text
    return None


def _with_motif(san: str, m: str | None, bang: bool) -> str:
    if m == "Matt":
        return f"{san} – Matt!"
    return f"{san}{'!' if bang else ''}" + (f" mit {m}" if m else "") + "."


def explain_trap_punish(fen: str, setup: str, line: list[str]) -> str:
    b = chess.Board(fen)
    setup_san = san_de(b, setup)
    b.push_uci(setup)
    first = chess.Move.from_uci(line[0])
    m = motif(b, first)
    text = f"Die Falle: Nach {setup_san}? kommt " + _with_motif(san_de(b, first), m, bang=True)
    g = gain(b, line, b.turn) if m != "Matt" else None
    return text + (f" Am Ende {g}." if g else "")


def explain_trap_avoid(fen: str, tempting: str, refutation: str, line: list[str]) -> str:
    b = chess.Board(fen)
    bt = b.copy()
    tempting_san = san_de(b, tempting)
    bt.push_uci(tempting)
    ref = chess.Move.from_uci(refutation)
    m = motif(bt, ref)
    lost = bt.piece_at(ref.to_square) if bt.is_capture(ref) and not bt.is_en_passant(ref) else None
    if m is None and lost and lost.piece_type != chess.PAWN:
        text = f"Die Falle: {tempting_san}? sieht verlockend aus, aber dann kommt {san_de(bt, ref)}! – du verlierst {_ACC[lost.piece_type]}."
    else:
        text = f"Die Falle: {tempting_san}? sieht verlockend aus, aber dann kommt " + _with_motif(san_de(bt, ref), m, bang=True)
    return f"{text} Richtig ist {san_de(b, line[0])}."


def explain_key_move(fen: str, line: list[str]) -> str:
    b = chess.Board(fen)
    first = chess.Move.from_uci(line[0])
    m = motif(b, first)
    text = "Der Schlüsselzug ist " + _with_motif(san_de(b, first), m, bang=False)
    g = gain(b, line, b.turn) if m != "Matt" else None
    return text + (f" Am Ende {g}." if g else "")


def explain_line(fen: str, moves: list[str], limit: int = 10) -> str:
    b = chess.Board(fen)
    parts = []
    for i, m in enumerate(moves[:limit]):
        mv = chess.Move.from_uci(m)
        san = san_de(b, mv)
        # Schwarze Züge direkt nach einem weißen Zug ohne Nummer: „1.e4 e5“
        parts.append(san.split("…", 1)[1] if "…" in san and i > 0 else san)
        b.push(mv)
    return f"Merke dir die Hauptlinie: {' '.join(parts)}{' usw' if len(moves) > limit else ''}."


def _move(board: chess.Board, text: str) -> chess.Move:
    """Zug als UCI („f3e5“) oder SAN („Nxe5“, so steht das Muster in den Paketen)."""
    try:
        move = chess.Move.from_uci(text)
        if move in board.legal_moves:
            return move
    except ValueError:
        pass
    return board.parse_san(text)


def _task(card: Card) -> chess.Board:
    b = chess.Board(card.fen)
    if card.setup_move:
        b.push_uci(card.setup_move)
    return b


def explain_card(card: Card) -> str | None:
    """Erklärung für jede Kartenart; nie ein Absturz – im Zweifel keine Erklärung."""
    try:
        if not card.works and card.pattern:
            b = _task(card)
            return f"Hier funktioniert {san_de(b, _move(b, card.pattern))} nicht. Richtig ist {san_de(b, card.solution[0])}."
        if card.type == "line":
            # Beginnt die Linie nach dem ersten Zug des Gegners, gehört dieser Zug mit dazu.
            return explain_line(card.fen, ([card.setup_move] if card.setup_move else []) + card.solution)
        if card.type == "trap_punish" and card.setup_move:
            return explain_trap_punish(card.fen, card.setup_move, card.solution)
        b = _task(card)
        if card.type in ("key_move", "trap_punish"):
            return explain_key_move(b.fen(), card.solution)
        first = chess.Move.from_uci(card.solution[0])
        m = motif(b, first)
        if card.type == "trap_avoid":
            return f"Vorsicht, hier lauert eine Falle. Richtig ist {san_de(b, first)}."
        if card.type == "motif":
            return "Die Kombination beginnt mit " + _with_motif(san_de(b, first), m, bang=True)
        if card.type == "my_mistake":
            return "Besser ist " + _with_motif(san_de(b, first), m, bang=False)
    except (ValueError, AssertionError, IndexError):
        return None
    return None
