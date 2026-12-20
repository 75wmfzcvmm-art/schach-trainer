"""Erklärung zu jedem Zug einer Linie und Warnungen, was man dort nicht spielen sollte (Design 2026-12-07).

Jede Regel prüft am Brett nach; was nicht sicher erkannt wird, bleibt weg. Höchstens zwei Gründe je Zug und
zwei Warnungen je Stellung. Der Zug selbst wird mit `san_de` geschrieben – ein illegaler Zug wirft.
"""
from __future__ import annotations

import chess

from . import config
from .engine import eval_after
from .explain import _ACC, _DE, _hangs, _material, _worth_attacking, motif, san_de

MAX_REASONS = 2
MAX_WARNINGS = 2
CENTER = (chess.D4, chess.E4, chess.D5, chess.E5)
HOME = {
    chess.WHITE: {chess.B1: chess.KNIGHT, chess.G1: chess.KNIGHT, chess.C1: chess.BISHOP, chess.F1: chess.BISHOP},
    chess.BLACK: {chess.B8: chess.KNIGHT, chess.G8: chess.KNIGHT, chess.C8: chess.BISHOP, chess.F8: chess.BISHOP},
}
WEAK = {chess.WHITE: chess.F7, chess.BLACK: chess.F2}       # schwacher Punkt des Gegners
_NOM = {chess.PAWN: "der Bauer", chess.KNIGHT: "der Springer", chess.BISHOP: "der Läufer", chess.ROOK: "der Turm",
        chess.QUEEN: "die Dame", chess.KING: "der König"}
_DAT = {chess.KNIGHT: "dem Springer", chess.BISHOP: "dem Läufer", chess.ROOK: "dem Turm", chess.QUEEN: "der Dame",
        chess.KING: "dem König"}


def _dat(board: chess.Board, sq: int) -> str:
    p = board.piece_at(sq)
    if p.piece_type == chess.PAWN:
        return f"dem {chess.FILE_NAMES[chess.square_file(sq)]}-Bauern"
    return f"{_DAT[p.piece_type]} {chess.square_name(sq)}"


def _plain_san(board: chess.Board, move: chess.Move) -> str:
    return board.san(move).translate(_DE)


def _was_capture_on(board: chess.Board, sq: int) -> bool:
    """Hat der letzte Zug (aus der Zugliste des Bretts) auf `sq` geschlagen?"""
    if not board.move_stack or board.peek().to_square != sq:
        return False
    before = board.copy()
    last = before.pop()
    return before.is_capture(last)


def reasons(board: chess.Board, uci: str, future: list[str], prev: str | None = None) -> list[str]:
    """Gründe für den Zug, wichtigste zuerst (ohne den Zug selbst), z. B. ["bereitet d4 vor"]."""
    move = chess.Move.from_uci(uci)
    san_de(board, move)                                  # prüft die Gültigkeit
    me = board.turn
    piece = board.piece_at(move.from_square)
    after = board.copy()
    after.push(move)
    if after.is_checkmate():
        return ["setzt matt"]
    moved = after.piece_at(move.to_square)
    out: list[str] = []

    def add(text: str) -> None:
        if text not in out:
            out.append(text)

    # Schlagen bzw. Zurückschlagen (nur wenn der Vorzug auf diesem Feld selbst geschlagen hat)
    if board.is_capture(move):
        if _was_capture_on(board, move.to_square):
            add("schlägt zurück")
        else:
            sq = move.to_square
            if board.is_en_passant(move):
                sq = chess.square(chess.square_file(move.to_square), chess.square_rank(move.from_square))
            add(f"schlägt {_ACC[board.piece_at(sq).piece_type]} {chess.square_name(sq)}")
    if board.is_check():
        if piece.piece_type == chess.KING:
            add("bringt den König aus dem Schach")
        elif not board.is_capture(move):
            add("stellt sich dem Schach in den Weg")
    if after.is_check():
        add("gibt Schach")
    new_attacks = after.attacks(move.to_square) & ~board.attacks(move.from_square)
    # Angriff auf eine lohnende Figur – nur, wenn die gezogene Figur nicht einfach geschlagen werden kann
    if not _hangs(after, move.to_square):
        targets = [(sq, p) for sq in new_attacks
                   if (p := after.piece_at(sq)) and p.color != me and p.piece_type != chess.KING
                   and _worth_attacking(after, sq, p, moved)]
        for sq, p in sorted(targets, key=lambda t: -int(t[1].piece_type))[:1]:
            add(f"greift {_ACC[p.piece_type]} {chess.square_name(sq)} an")
        weak = WEAK[me]
        target = after.piece_at(weak)
        defenders = after.attackers(not me, weak)
        if (weak in new_attacks and target and target.color != me and target.piece_type == chess.PAWN and defenders
                and all(after.piece_at(d).piece_type == chess.KING for d in defenders)):
            add(f"zielt auf den schwachen Punkt {chess.square_name(weak)}")
        # Zweiter Angreifer auf eine gegnerische Figur oder einen Bauern, die allein nicht zu holen wären
        pressed = [(sq, p) for sq in new_attacks
                   if (p := after.piece_at(sq)) and p.color != me and p.piece_type != chess.KING
                   and len(after.attackers(me, sq)) >= 2 and not _worth_attacking(after, sq, p, moved)]
        for sq, _ in sorted(pressed, key=lambda t: -int(t[1].piece_type))[:1]:
            add(f"erhöht den Druck auf {chess.square_name(sq)}")
    # Deckt eine eigene angegriffene Figur (die Rochade zählt nicht: der Turm deckt nur nebenbei)
    covered = [(sq, p) for sq in (new_attacks if piece.piece_type != chess.KING else [])
               if (p := after.piece_at(sq)) and p.color == me and p.piece_type != chess.KING
               and board.is_attacked_by(not me, sq) and after.is_attacked_by(not me, sq)]
    covered = sorted(covered, key=lambda t: (-int(t[1].piece_type), t[0]))[:2]
    if len(covered) == 2 and all(p.piece_type == chess.PAWN for _, p in covered):
        add(f"deckt die Bauern {chess.square_name(covered[0][0])} und {chess.square_name(covered[1][0])}")
    elif covered:
        add("deckt " + " und ".join(f"{_ACC[p.piece_type]} {chess.square_name(sq)}" for sq, p in covered))
    # Bringt eine hängende Figur in Sicherheit
    if (piece.piece_type != chess.KING and not board.is_capture(move) and _hangs(board, move.from_square)
            and not _hangs(after, move.to_square)):
        add(f"bringt {_ACC[piece.piece_type]} in Sicherheit")
    # Fesselung an den König
    if moved.piece_type in (chess.BISHOP, chess.ROOK, chess.QUEEN):
        for sq, p in after.piece_map().items():
            if (p.color != me and p.piece_type not in (chess.KING, chess.PAWN) and after.is_pinned(p.color, sq)
                    and not board.is_pinned(p.color, sq) and move.to_square in after.pin(p.color, sq)
                    and chess.Move(sq, move.to_square) not in after.legal_moves):  # schlägt einfach zurück
                add(f"fesselt {_ACC[p.piece_type]} {chess.square_name(sq)} an den König")
                break
    # Bauernzug bereitet einen späteren eigenen Zug der Linie vor (deckt dessen Zielfeld; kein Schlagen)
    fb = after.copy()
    for i, m in enumerate(future[:6] if piece.piece_type == chess.PAWN else []):
        fm = chess.Move.from_uci(m)
        if fm not in fb.legal_moves:
            break
        if i % 2 == 1 and fm.to_square in new_attacks and fm.to_square != move.to_square and not fb.is_capture(fm):
            add(f"bereitet {_plain_san(fb, fm)} vor")
            break
        fb.push(fm)
    if board.is_castling(move):
        add("bringt den König mit der Rochade in Sicherheit")
    if HOME[me].get(move.from_square) == piece.piece_type:
        add(f"entwickelt {_ACC[piece.piece_type]}")
    if piece.piece_type == chess.PAWN:
        if move.to_square in CENTER:
            add("besetzt das Zentrum")
        for sq in new_attacks:
            p = after.piece_at(sq)
            if (sq in CENTER and p and p.color != me and p.piece_type == chess.PAWN
                    and not any(chess.square_name(sq) in r for r in out)):
                add(f"greift den Bauern {chess.square_name(sq)} an")
        for sq in board.pieces(chess.BISHOP, me):
            if len(after.attacks(sq)) - len(board.attacks(sq)) >= 3:
                add(f"öffnet dem Läufer {chess.square_name(sq)} den Weg")
                break
        # Nimmt einer gegnerischen Leichtfigur ein Feld, von dem aus sie eine eigene Figur angreifen würde
        for x in new_attacks:
            if board.piece_at(x):
                continue
            for e_sq in board.attackers(not me, x):
                if e_sq == move.to_square:                 # wird mit diesem Zug geschlagen
                    continue
                e = board.piece_at(e_sq)
                if e.piece_type not in (chess.KNIGHT, chess.BISHOP):
                    continue
                tmp = after.copy()
                tmp.remove_piece_at(e_sq)
                tmp.set_piece_at(x, e)
                hits = [s for s in tmp.attacks(x) if (q := tmp.piece_at(s)) and q.color == me
                        and (q.piece_type not in (chess.PAWN, chess.KING) or s == WEAK[not me])]
                if hits:
                    add(f"nimmt {_dat(board, e_sq)} das Feld {chess.square_name(x)}")
                    break
        # Kontrolliert ein freies Zentrumsfeld (nicht doppelt zu „bereitet … vor“)
        if not any(r.startswith("bereitet") for r in out):
            for sq in sorted(new_attacks & chess.SquareSet(CENTER)):
                if not after.piece_at(sq):
                    add(f"kontrolliert das Feld {chess.square_name(sq)}")
                    break
    return out[:MAX_REASONS]


def move_note(board: chess.Board, uci: str, future: list[str], prev: str | None = None) -> dict:
    """{"san": "4.c3", "why": "bereitet d4 vor"} – `why` fehlt, wenn nichts sicher erkannt wurde."""
    note = {"san": san_de(board, uci)}
    why = reasons(board, uci, future, prev)
    if why:
        note["why"] = " und ".join(why)
    return note


def _path(move: chess.Move) -> chess.SquareSet:
    return chess.SquareSet(chess.between(move.from_square, move.to_square)) | chess.SquareSet([move.to_square])


def _blocked(board: chess.Board, alt: chess.Move, planned: list[chess.Move]) -> str | None:
    """„Nicht 3.d3 – der Bauer steht dann dem Läufer f1 auf dem Weg nach c4 im Weg.“

    Nur Bauern und Springer versperren (kein Schlagzug), nur Läufern oder Bauern; einem Läufer nur echt
    dazwischen, einem Bauern auch auf seinem Zielfeld (er kann nicht ausweichen)."""
    piece = board.piece_at(alt.from_square)
    if piece.piece_type not in (chess.PAWN, chess.KNIGHT) or board.is_capture(alt):
        return None
    for m in planned:
        q = board.piece_at(m.from_square)
        if not q or q.color != board.turn or m.from_square == alt.from_square or q.piece_type not in (chess.PAWN, chess.BISHOP):
            continue
        if q.piece_type == chess.PAWN and chess.square_file(m.from_square) != chess.square_file(m.to_square):
            continue  # ein Bauer schlägt dort später – ein Stein auf dem Feld versperrt ihn nicht
        way = _path(m) if q.piece_type == chess.PAWN else chess.SquareSet(chess.between(m.from_square, m.to_square))
        if alt.to_square in way:
            return (f"Nicht {san_de(board, alt)} – {_NOM[piece.piece_type]} stünde dann {_dat(board, m.from_square)} "
                    f"im Weg, der hier nach {chess.square_name(m.to_square)} will.")
    return None


def _net_after(board: chess.Board, moves: list[str]) -> int:
    """Materialänderung für die Seite am Zug nach den (gültigen) Zügen."""
    me = board.turn
    b = board.copy()
    start = _material(b, me) - _material(b, not me)
    for m in moves:
        mv = chess.Move.from_uci(m)
        if mv not in b.legal_moves:
            break
        b.push(mv)
    return _material(b, me) - _material(b, not me) - start


def _refuted(board: chess.Board, alt: chess.Move, loss: int, engine, depth: int) -> str:
    alt_san = san_de(board, alt)
    mark = "?" if loss >= config.TRAP_GAIN_MIN_CP else "?!"
    b2 = board.copy()
    b2.push(alt)
    lines = engine.analyse(b2.fen(), depth=depth)
    if lines and lines[0].moves:
        ref = chess.Move.from_uci(lines[0].moves[0])
        if ref in b2.legal_moves:
            ref_san = san_de(b2, ref)
            m = motif(b2, ref)
            lost = b2.piece_at(ref.to_square) if b2.is_capture(ref) and not b2.is_en_passant(ref) else None
            if lost and _net_after(board, [alt.uci()] + lines[0].moves[:2]) > -2:
                lost = None                    # wird zurückgeschlagen bzw. war ein Abtausch
            if m == "Matt":
                return f"Nicht {alt_san}{mark} – dann kommt {ref_san} – Matt!"
            if m:
                return f"Nicht {alt_san}{mark} – dann kommt {ref_san}! mit {m}."
            if lost and lost.piece_type != chess.PAWN:
                return f"Nicht {alt_san}{mark} – dann kommt {ref_san}! – du verlierst {_ACC[lost.piece_type]}."
    pawns = f"{loss / 100:.1f}".replace(".", ",")
    return f"Nicht {alt_san}{mark} – Stockfish bewertet das um {pawns} Bauern schlechter."


def warnings(board: chess.Board, main: str, future: list[str], explorer, engine,
             depth: int = config.DEPTH) -> list[str]:
    """Häufige Alternativen zum Hauptzug, die man hier nicht spielen sollte – nur mit nachprüfbarem Grund."""
    planned = [chess.Move.from_uci(main)] + [chess.Move.from_uci(m) for m in future[1::2][:3]]
    alts = [s for s in explorer.moves(board.fen(), "lichess", ratings=config.NOTE_RATINGS)
            if s.uci != main and s.share >= config.NOTE_ALT_SHARE]
    best = None
    out: list[str] = []
    for s in alts:
        if len(out) >= MAX_WARNINGS:
            break
        alt = chess.Move.from_uci(s.uci)
        if alt not in board.legal_moves:
            continue
        text = _blocked(board, alt, planned)
        if not text:
            if best is None:
                best = engine.analyse(board.fen(), depth=depth)
            if not best:
                continue
            loss = best[0].cp - eval_after(board.fen(), s.uci, engine, depth)
            if loss >= config.NOTE_WARN_CP:
                text = _refuted(board, alt, loss, engine, depth)
        if text:
            out.append(text)
    return out


def _probability(moves: list[str], fen: str, me: chess.Color, explorer) -> float:
    """Wie oft kommt die Linie vor? Produkt der Anteile der Gegnerzüge (Lichess, Spieler wie der Gegner)."""
    b = chess.Board(fen)
    p = 1.0
    for m in moves:
        if b.turn != me:
            shares = {s.uci: s.share for s in explorer.moves(b.fen(), "lichess", ratings=config.OPPONENT_RATINGS)}
            p *= shares.get(m, 1e-6)
        b.push_uci(m)
    return p


def build_notes(pack: dict, explorer, engine, depth: int = config.DEPTH) -> dict:
    """Erklärungsdatei einer Eröffnung: Varianten (häufigste Linie je Name) und ein Satz je Stellung+Zug."""
    me = chess.WHITE if pack["entry"]["color"] == "white" else chess.BLACK
    lines = []
    for c in pack["cards"]:
        if c["type"] != "line":
            continue
        moves = ([c["setupMove"]] if c.get("setupMove") else []) + list(c["solution"])
        lines.append((_probability(moves, c["fen"], me, explorer), c["fen"], moves, c["variation"]))
    lines.sort(key=lambda t: -t[0])
    variations: dict[str, list[str]] = {}
    notes: dict[str, dict] = {}
    for _, fen, moves, name in lines:
        variations.setdefault(name, moves)
        b = chess.Board(fen)
        for i, m in enumerate(moves):
            key = f"{b.epd()} {m}"
            if key not in notes:
                note = move_note(b, m, moves[i + 1:])
                if b.turn == me:
                    warn = warnings(b, m, moves[i + 1:], explorer, engine, depth)
                    if warn:
                        note["warn"] = warn
                notes[key] = note
            b.push_uci(m)
    return {"version": 1, "entry": pack["entry"]["slug"],
            "variations": [{"name": n, "moves": mv} for n, mv in variations.items()], "notes": notes}
