"""Karten-Erklärungen: Warum gerade dieser Zug? (Design 2026-12-12)

Zukunft (Drohungen, nächste Züge) und Unterschied zu einer ähnlichen Karte. Jede Aussage wird am Brett oder mit
Stockfish nachgeprüft; was nicht sicher ist, bleibt weg.
"""
from __future__ import annotations

import re
from collections import Counter
from dataclasses import dataclass, field

import chess

from . import config
from .engine import eval_after
from .explain import VALUES, _hangs, _move, _sacrifice, _task, motif, san_de
from .model import Card, card_from_json
from .notes import CENTER, reasons

_PIECE = {chess.PAWN: "Bauer", chess.KNIGHT: "Springer", chess.BISHOP: "Läufer", chess.ROOK: "Turm",
          chess.QUEEN: "Dame", chess.KING: "König"}
_GENERIC = ("entwickelt", "besetzt das Zentrum", "kontrolliert das Feld", "öffnet dem", "schlägt zurück",
            "bringt den König mit der Rochade", "gibt Schach", "öffnet dem Läufer")
PV_PLIES = 6
_WIN_CP = {"einen Bauern": 60, "zwei Bauern": 120}          # Stockfish muss den Gewinn bestätigen
_WIN_CP_DEFAULT = 150
CLEAR_CP = 100                # klarer Vorteil
EQUAL_CP = 50                 # darunter gilt die Stellung als ausgeglichen


@dataclass(frozen=True)
class Text:
    text: str
    weak: bool            # kein echter Grund gefunden: Text von Hand schreiben
    parts: dict[str, str] = field(default_factory=dict)   # why / threat / caution / gain
    mixup: str | None = None                              # Vergleich mit einer ähnlichen Karte, nur hinter dem Knopf


PART_ORDER = ("why", "threat", "caution", "gain")


def _assemble(found: dict[str, str | None], mixup: str | None, weak: bool) -> Text:
    """Teile in fester Reihenfolge, zusammen höchstens EXPLAIN_MAX_CHARS; „Warum“ ist immer dabei."""
    parts: dict[str, str] = {}
    for key in PART_ORDER:
        value = found.get(key)
        if value and (not parts or len(" ".join([*parts.values(), value])) <= config.EXPLAIN_MAX_CHARS):
            parts[key] = value
    return Text(" ".join(parts.values()), weak, parts, mixup)


# ---------- Material ----------
def _counts(board: chess.Board, me: chess.Color) -> dict[int, int]:
    return {t: len(board.pieces(t, me)) - len(board.pieces(t, not me)) for t in VALUES if t != chess.KING}


def _won(before: chess.Board, after: chess.Board, me: chess.Color) -> str | None:
    """Was hat `me` zwischen den beiden (ruhigen) Stellungen gewonnen? Nur eindeutige Fälle werden benannt."""
    a, b = _counts(before, me), _counts(after, me)
    d = {t: b[t] - a[t] for t in a}
    total = sum(VALUES[t] * n for t, n in d.items())
    minor, rook, queen, pawn = d[chess.KNIGHT] + d[chess.BISHOP], d[chess.ROOK], d[chess.QUEEN], d[chess.PAWN]
    if total <= 0:
        return None
    if not minor and not rook and not queen:
        return {1: "einen Bauern", 2: "zwei Bauern"}.get(pawn, "mehrere Bauern")
    if queen == 1 and not rook and not minor:
        return "die Dame"
    if rook == 1 and not minor and not queen:
        return "einen Turm"
    if minor == 1 and not rook and not queen and pawn >= -1:
        return "eine Figur"
    if rook == 1 and minor == -1 and not queen:
        return "die Qualität"
    return "Material" if total >= 2 else None


def _quiet_end(board: chess.Board, moves: list[str], engine, depth: int) -> tuple[chess.Board, int]:
    """Züge spielen, dann Schlagfolgen der Engine zu Ende; Endstellung und Bewertung aus Sicht von board.turn."""
    me, b = board.turn, board.copy()
    for m in moves:
        b.push_uci(m)
    if b.is_game_over():
        cp = config.MATE_CP if b.is_checkmate() and b.turn != me else 0
        return b, cp
    lines = engine.analyse(b.fen(), depth=depth)
    if not lines:
        return b, 0
    cp = lines[0].cp if b.turn == me else -lines[0].cp
    for m in lines[0].moves[:PV_PLIES]:
        mv = chess.Move.from_uci(m)
        if mv not in b.legal_moves or not (b.is_capture(mv) or b.is_check()):
            break
        b.push(mv)
    return b, cp


def outcome(board: chess.Board, moves: list[str], engine, depth: int, before: chess.Board | None = None) -> str | None:
    """„gewinnst du eine Figur“-Objekt („eine Figur“, „Matt“) für die Seite am Zug – oder None.

    `before`: Stellung vor dem Gegnerzug; ein reines Zurückschlagen zählt so nicht als Gewinn."""
    end, cp = _quiet_end(board, moves, engine, depth)
    if end.is_checkmate() and end.turn != board.turn:
        return "Matt"
    won = _won(board, end, board.turn)
    if won and before is not None:            # ein Zurückschlagen zählt nicht: gegen die Stellung davor rechnen
        won = _won(before, end, board.turn)
    if won is None or cp < _WIN_CP.get(won, _WIN_CP_DEFAULT):
        return None
    return won


# ---------- Bausteine ----------
def _generic(reason: str) -> bool:
    return reason.startswith(_GENERIC)


def _why(board: chess.Board, uci: str, future: list[str]) -> list[str]:
    """Gründe für den Zug; ein sicheres Motiv geht vor."""
    m = motif(board, chess.Move.from_uci(uci))
    if m == "Matt":
        return ["setzt matt"]
    trade = _trade(board, uci, future)
    if trade:
        return [trade]
    found = reasons(board, uci, future)
    plain = [r for r in found if _generic(r)]
    develops = [r for r in plain if r.startswith(("entwickelt", "schlägt zurück"))]
    found = ([r for r in found if not _generic(r)] + _position_reasons(board, uci) + develops
             + _quiet_reasons(board, uci) + [r for r in plain if r not in develops])
    found = _distinct(found)[:2]
    if not m:
        return found
    if m.startswith("Fesselung"):
        return sorted(found, key=lambda r: not r.startswith("fesselt"))
    verb = "ist eine " if m.startswith("Gabel") else "ist ein "
    captured = [r for r in found if r.startswith("schlägt ") and r != "schlägt zurück"]
    return (captured + [verb + m] + _distinct([r for r in found if not _generic(r) and not r.startswith("greift")
                                               and r not in captured and not _squares(r) & _squares(m)]))[:2]


def _position_reasons(board: chess.Board, uci: str) -> list[str]:
    """Stille Gründe, die `notes.reasons` nicht kennt: Fesselung an die Dame, gelöste Fesselung, offene Linie."""
    move, me = chess.Move.from_uci(uci), board.turn
    after = board.copy()
    after.push(move)
    piece, out = after.piece_at(move.to_square), []
    if piece.piece_type == chess.BISHOP and not _hangs(after, move.to_square):
        for sq in after.attacks(move.to_square):
            p = after.piece_at(sq)
            if not p or p.color == me or p.piece_type != chess.KNIGHT:
                continue
            without = after.copy()
            without.remove_piece_at(sq)
            for q in without.attacks(move.to_square) & ~after.attacks(move.to_square):
                behind = after.piece_at(q)
                if behind and behind.color != me and behind.piece_type == chess.QUEEN:
                    out.append(f"fesselt den Springer {chess.square_name(sq)} an die Dame {chess.square_name(q)}")
    for sq, p in board.piece_map().items():
        if (p.color == me and p.piece_type not in (chess.KING, chess.PAWN) and sq != move.from_square
                and board.is_pinned(me, sq) and not after.is_pinned(me, sq)):
            own = "deiner Dame" if p.piece_type == chess.QUEEN else f"deines {_PIECE[p.piece_type]}s"
            out.append(f"löst die Fesselung {own} {chess.square_name(sq)}")
    if piece.piece_type == chess.ROOK and chess.square_file(move.from_square) != chess.square_file(move.to_square):
        line = chess.BB_FILES[chess.square_file(move.to_square)]
        if not after.pieces(chess.PAWN, me) & line:
            kind = "halboffene" if after.pieces(chess.PAWN, not me) & line else "offene"
            out.append(f"stellt den Turm auf die {kind} {chess.FILE_NAMES[chess.square_file(move.to_square)]}-Linie")
    return out


def _quiet_reasons(board: chess.Board, uci: str) -> list[str]:
    """Gründe für ruhige Züge: Rochade frei, Läufer vor der Bauernkette, Zielfeld h7, Zentrum, Läuferfianchetto."""
    move, me = chess.Move.from_uci(uci), board.turn
    after = board.copy()
    after.push(move)
    piece, out = after.piece_at(move.to_square), []
    rank = 0 if me == chess.WHITE else 7
    f, g = chess.square(5, rank), chess.square(6, rank)
    if (board.has_kingside_castling_rights(me) and move.from_square in (f, g)
            and not after.piece_at(f) and not after.piece_at(g)):
        out.append("macht den Weg für die kurze Rochade frei")
    if piece.piece_type == chess.BISHOP and move.from_square == chess.square(2, rank):
        def own_pawn(file: int, steps: int) -> bool:
            at = chess.square(file, steps if me == chess.WHITE else 7 - steps)
            return after.piece_at(at) == chess.Piece(chess.PAWN, me)
        if own_pawn(4, 1) and own_pawn(3, 3) and chess.square_file(move.to_square) > 3:
            out.append(f"bringt den Läufer ins Freie, bevor der Bauer auf {'e3' if me == chess.WHITE else 'e6'} ihn einsperrt")
    attacks = after.attacks(move.to_square)
    target = chess.H7 if me == chess.WHITE else chess.H2
    if piece.piece_type == chess.BISHOP and target in attacks and after.piece_at(target):
        out.append(f"zielt auf {chess.square_name(target)} vor dem {'schwarzen' if me == chess.WHITE else 'weißen'} Königsflügel")
    if piece.piece_type == chess.PAWN:
        home = chess.square(5, rank)
        corner = chess.square(6, 1 if me == chess.WHITE else 6)
        if move.from_square == corner and after.piece_at(home) == chess.Piece(chess.BISHOP, me) and not board.is_capture(move):
            out.append(f"macht dem Läufer das Feld {chess.square_name(corner)} auf der langen Diagonale frei")
        for sq in board.pieces(chess.BISHOP, me):
            if len(after.attacks(sq)) - len(board.attacks(sq)) == 2:
                out.append(f"öffnet dem Läufer {chess.square_name(sq)} den Weg")
    if piece.piece_type in (chess.KNIGHT, chess.BISHOP):
        own = [sq for sq in attacks & chess.SquareSet(CENTER)
               if after.piece_at(sq) == chess.Piece(chess.PAWN, me) and sq not in board.attacks(move.from_square)]
        if own:
            out.append(f"deckt den Bauern {chess.square_name(own[0])} zusätzlich")
        free = [chess.square_name(sq) for sq in sorted(attacks & chess.SquareSet(CENTER)) if not after.piece_at(sq)]
        if free:
            out.append(f"kontrolliert {' und '.join(free[:2])}")
    return out


def _squares(text: str) -> set[str]:
    return set(re.findall(r"\b[a-h][1-8]\b", text))


def _distinct(found: list[str]) -> list[str]:
    """Zweiten Grund weglassen, wenn er dasselbe Feld noch einmal nennt."""
    out: list[str] = []
    for r in found:
        if not any(_squares(r) & _squares(o) for o in out):
            out.append(r)
    return out


def _trade(board: chess.Board, uci: str, future: list[str]) -> str | None:
    """Gleichwertiger Abtausch, den die Linie sofort zurückschlägt."""
    move = chess.Move.from_uci(uci)
    piece, taken = board.piece_at(move.from_square), board.piece_at(move.to_square)
    if not taken or not future or VALUES[piece.piece_type] != VALUES[taken.piece_type]:
        return None
    if chess.Move.from_uci(future[0]).to_square != move.to_square or board.move_stack and \
            board.peek().to_square == move.to_square:
        return None
    return "tauscht die Damen" if piece.piece_type == chess.QUEEN else f"tauscht auf {chess.square_name(move.to_square)} ab"


def _concrete(board: chess.Board, pv: list[str], engine, depth: int) -> str | None:
    """Was macht den ersten Zug von `pv` stark? „mit Gabel gegen …“, „und gewinnt eine Figur“ – oder None."""
    first = chess.Move.from_uci(pv[0])
    m = motif(board, first)
    if m == "Matt":
        return "mit Matt"
    won = outcome(board, pv[:PV_PLIES], engine, depth)
    if won == "Matt":
        return "und setzt bald matt"
    if m:
        return f"mit {m}"
    return f"und gewinnt {won}" if won else None


def _null_threat(board: chess.Board, engine, depth: int) -> str | None:
    """Was droht die Gegenseite, wenn board.turn einfach nichts täte? „8…Sxd4 und gewinnt einen Bauern“."""
    if board.is_check():
        return None
    now = engine.analyse(board.fen(), depth=depth)
    passed = board.copy()
    passed.push(chess.Move.null())
    if passed.is_check() or not passed.is_valid():
        return None
    lines = engine.analyse(passed.fen(), depth=depth)
    if not now or not lines or not lines[0].moves or lines[0].cp + now[0].cp < config.EXPLAIN_THREAT_CP:
        return None
    what = _concrete(passed, lines[0].moves, engine, depth)
    first = chess.Move.from_uci(lines[0].moves[0])
    if what and "Bauern" in what and what.startswith("und") and not passed.is_capture(first) and not passed.gives_check(first):
        return None                             # ein stiller Zug, der irgendwann einen Bauern holt, ist keine Drohung
    return f"{san_de(passed, lines[0].moves[0])} {what}" if what else None


def _color(c: chess.Color) -> str:
    return "Weiß" if c == chess.WHITE else "Schwarz"


def _cost(board: chess.Board, bad: str, engine, depth: int) -> str | None:
    """Ohne greifbare Widerlegung: Was kostet der Zug laut Stockfish?"""
    best = engine.analyse(board.fen(), depth=depth)
    if not best:
        return None
    then = eval_after(board.fen(), bad, engine, depth)
    if best[0].cp - then < config.NOTE_WARN_CP:
        return None
    b = board.copy()
    b.push_uci(bad)
    if b.is_game_over():
        return "dann ist die Partie remis." if then == 0 else None
    reply = engine.analyse(b.fen(), depth=depth)[0].moves[0]
    san, foe = san_de(b, reply), _color(not board.turn)
    if then <= -CLEAR_CP:
        return f"dann steht nach {san} {foe} klar besser."
    if then < 0:
        return f"dann hat nach {san} {foe} das bessere Spiel."
    if then < EQUAL_CP:
        return f"dann ist nach {san} dein Vorteil weg." if best[0].cp >= CLEAR_CP else f"dann ist nach {san} alles ausgeglichen."
    return f"dann ist dein Vorteil nach {san} deutlich kleiner."


def refutation(board: chess.Board, bad: str, engine, depth: int) -> str | None:
    """„dann kommt 4…Dg5! mit Doppelangriff auf …“ bzw. mit dem Verlust – None ohne greifbaren Grund."""
    b = board.copy()
    b.push_uci(bad)
    lines = engine.analyse(b.fen(), depth=depth)
    if not lines or not lines[0].moves:
        return None
    pv = lines[0].moves
    ref = chess.Move.from_uci(pv[0])
    san, m = san_de(b, ref), motif(b, ref)
    if m == "Matt":
        return f"dann kommt {san} – Matt!"
    won = outcome(b, pv[:PV_PLIES], engine, depth, before=board)
    if m:
        return f"dann kommt {san}! mit {m}."
    if won == "Matt":
        return f"dann kommt {san}! und du wirst bald matt gesetzt."
    if won:
        return f"dann kommt {san}! und du verlierst {won}."
    return None


# ---------- Ähnliche Karte ----------
def _name(p: chess.Piece, me: chess.Color, sq: int) -> str:
    fem = p.piece_type == chess.QUEEN
    if p.color == me:
        own = "deine" if fem else "dein"
        return f"{own} {_PIECE[p.piece_type]}"
    adj = "schwarze" if p.color == chess.BLACK else "weiße"
    return f"{'die' if fem else 'der'} {adj} {_PIECE[p.piece_type]}"


def describe_difference(here: chess.Board, there: chess.Board) -> str | None:
    """„steht der schwarze Läufer auf c5 statt auf f8“ – Unterschied der ähnlichen Stellung, höchstens zwei Teile."""
    me = here.turn
    h, t = here.piece_map(), there.piece_map()
    gone = [(sq, p) for sq, p in sorted(h.items()) if t.get(sq) != p]      # nur hier
    new = [(sq, p) for sq, p in sorted(t.items()) if h.get(sq) != p]       # nur dort
    moved, extra = [], []
    for sq, p in new:
        match = next(((s, q) for s, q in gone if q == p), None)
        if match:
            gone = [g for g in gone if g != match]
            moved.append(f"{_name(p, me, sq)} auf {chess.square_name(sq)} statt auf {chess.square_name(match[0])}")
        else:
            extra.append(f"{_name(p, me, sq)} noch auf {chess.square_name(sq)}")
    standing = moved + extra
    missing = [f"{_name(p, me, sq)} auf {chess.square_name(sq)}" for sq, p in gone]
    if not 1 <= len(standing) + len(missing) <= 2:
        return None
    parts = [f"steht {' und '.join(standing)}"] if standing else []
    if missing:
        verb = "fehlen" if len(missing) == 2 else "fehlt"
        parts.append(f"{verb} {' und '.join(missing)}")
    return " und es ".join(parts)


def _distance(a: dict, b: dict) -> int:
    return sum(a.get(s) != b.get(s) for s in a.keys() | b.keys())


def _loss(board: chess.Board, uci: str, engine, depth: int) -> int:
    best = engine.analyse(board.fen(), depth=depth)
    return best[0].cp - eval_after(board.fen(), uci, engine, depth) if best else 0


def contrast(card: Card, others: list[Card], engine, depth: int = config.EXPLAIN_DEPTH) -> str | None:
    """Vergleich mit der ähnlichsten Karte, bei der man die Züge wirklich verwechseln kann."""
    here = _task(card)
    mine, pieces = card.solution[0], here.piece_map()
    near = []
    for o in others:
        if o.type == "line" or o.solution[0] == mine:
            continue
        there = _task(o)
        d = _distance(pieces, there.piece_map())
        if there.turn == here.turn and 0 < d <= config.EXPLAIN_MAX_DIFF:
            near.append((d, o.id, o, there))
    allowed = card.playable[0] if card.playable else []
    fallback = None
    for _, _, o, there in sorted(near, key=lambda n: n[:2]):
        diff = describe_difference(here, there)
        if not diff:
            continue
        other = o.solution[0]
        intro = f"In einer ähnlichen Karte {diff}: Dort ist {san_de(there, other)} richtig"
        if (chess.Move.from_uci(other) in here.legal_moves and other not in allowed
                and _loss(here, other, engine, depth) >= config.NOTE_WARN_CP):
            ref = refutation(here, other, engine, depth)
            if ref:
                return f"{intro}. Spielst du das hier, {ref}"
            cost = _cost(here, other, engine, depth)
            fallback = fallback or (f"{intro}. Spielst du das hier, {cost}" if cost else None)
        elif not fallback and chess.Move.from_uci(mine) in there.legal_moves \
                and mine not in (o.playable[0] if o.playable else []) \
                and _loss(there, mine, engine, depth) >= config.NOTE_WARN_CP:
            fallback = f"{intro}, nicht {san_de(there, mine)}."
    return fallback


# ---------- Karten ----------
def _followup(board: chess.Board, line: list[str]) -> tuple[str, bool] | None:
    """„Nach 8…Sf5 kommt 9.Sa4 – das greift die Dame b6 an.“ und ob der Grund mehr als allgemein ist."""
    if len(line) < 3:
        return None
    b = board.copy()
    b.push_uci(line[0])
    reply = san_de(b, line[1])
    b.push_uci(line[1])
    why = _why(b, line[2], line[3:])
    if not why:
        return None
    strong = next((w for w in why if not _generic(w)), None)
    best = "schlägt zurück" if "schlägt zurück" in why else strong or why[0]
    return f"Nach {reply} kommt {san_de(b, line[2])} – das {best}.", strong is not None


def _future(card: Card, board: chess.Board, engine, depth: int) -> list[str]:
    """Konkrete Sätze über die Zukunft, wichtigste zuerst."""
    before = chess.Board(card.fen) if card.setup_move else None
    if before is not None:
        before.turn = board.turn
    won = outcome(board, card.solution, engine, depth, before)
    if won:
        return ["Am Ende setzt du matt." if won == "Matt" else f"Unterm Strich gewinnst du {won}."]
    out = []
    first = chess.Move.from_uci(card.solution[0])
    after = board.copy()
    after.push(first)
    taken_back = len(card.solution) > 1 and chess.Move.from_uci(card.solution[1]).to_square == first.to_square
    if not after.is_game_over() and not taken_back:
        mine = _null_threat(after, engine, depth)
        if mine:
            out.append(f"Danach drohst du {mine}.".replace(" und gewinnt ", " und gewinnst "))
    theirs = None if board.is_capture(first) else _null_threat(board, engine, depth)
    if theirs:
        out.append(f"{_color(not board.turn)} droht sonst {theirs}.")
    return out


def _lead(card: Card, board: chess.Board, trap: tuple[str, str] | None, engine,
          depth: int) -> tuple[str, str | None, bool]:
    """Satz „Warum“, Satz „Vorsicht“ (verlockender Fehlzug) und ob ein echter Grund dabei ist."""
    first = card.solution[0]
    san, why = san_de(board, first), _why(board, first, card.solution[1:])
    sac = _sacrifice(board, card.solution)
    if sac and not any(w.startswith("ist ") for w in why):
        reason, strong = f"{san}! – {sac}", True
    elif why:
        reason, strong = f"{san} {' und '.join(why)}.", any(not _generic(w) for w in why)
    else:
        reason, strong = f"{san}!", False
    if trap:
        bad, ref = trap
        return reason, f"{bad}? sieht verlockend aus, aber {ref}", True
    if card.type == "trap_punish" and card.works and card.setup_move:
        return f"{san_de(chess.Board(card.fen), card.setup_move)}? ist ein Fehler: {reason}", None, strong
    return reason, None, strong


def _trap(card: Card, board: chess.Board, tempting: str | None, engine, depth: int) -> tuple[str, str] | None:
    bad = tempting if card.type == "trap_avoid" else (card.pattern if not card.works else None)
    if not bad:
        return None
    move = _move(board, bad)
    if move.uci() == card.solution[0]:
        return None
    ref = refutation(board, move.uci(), engine, depth) or _cost(board, move.uci(), engine, depth)
    return (san_de(board, move), ref) if ref else None


def explain_position(card: Card, others: list[Card], engine, tempting: str | None = None,
                     depth: int = config.EXPLAIN_DEPTH) -> Text:
    board = _task(card)
    trap = _trap(card, board, tempting, engine, depth)
    lead, caution, strong = _lead(card, board, trap, engine, depth)
    future = _future(card, board, engine, depth)
    follow = _followup(board, card.solution)
    if follow and " Nach " in lead and "Opfer" in lead or "opfer. Nach" in lead:
        follow = None                                  # der Opfer-Satz nennt die Folge schon
    # Droht nur, die Figur zu schlagen, die der erste Satz schon nennt: lieber zeigen, wie es weitergeht
    if follow and follow[1]:
        future = [f for f in future if not (f.startswith("Danach") and _targets(f) & _squares(lead))] or [follow[0]]
    compare = None if trap else contrast(card, others, engine, depth)
    if not future and follow:
        future = [follow[0]]
    weak = not (strong or compare or (follow and follow[1]) or (future and future != [follow and follow[0]]))
    threat = next((f for f in future if " droht" in f or f.startswith("Danach drohst")), None)
    gain = next((f for f in future if f != threat), None)
    return _assemble({"why": lead, "threat": threat, "caution": caution, "gain": gain}, compare, weak)


def _targets(text: str) -> set[str]:
    return set(re.findall(r"x([a-h][1-8])", text))


def _moves(card: Card) -> list[str]:
    return ([card.setup_move] if card.setup_move else []) + card.solution


def _missing(now: chess.Board, before: chess.Board, me: chess.Color) -> str | None:
    """Was fehlt `me` nach dem Schlagzug des Gegners, wenn es nicht zurückschlägt?"""
    had, has = _counts(before, me), _counts(now, me)
    if sum(VALUES[t] * n for t, n in has.items()) >= 0:
        return None
    lost = next((t for t in has if has[t] < had[t]), None)
    if lost is None:
        return None
    return {chess.PAWN: "ein Bauer", chess.QUEEN: "die Dame", chess.ROOK: "ein Turm"}.get(lost, "eine Figur")


def explain_line_card(card: Card, others: list[Card], engine, depth: int = config.EXPLAIN_DEPTH) -> Text:
    """Wo weicht der Gegner von der Nachbarlinie ab, und was ist die Antwort darauf?"""
    moves = _moves(card)
    me = chess.WHITE if card.side == "white" else chess.BLACK
    at, rivals, often = 0, {}, Counter()
    for o in others:
        om = _moves(o)
        if o.type != "line" or om == moves:
            continue
        i = next((k for k, (x, y) in enumerate(zip(moves, om)) if x != y), None)
        if i is None or i + 1 >= len(moves) or i + 1 >= len(om) or (i % 2 == 0) == (me == chess.WHITE):
            continue
        if i > at:
            at, rivals, often = i, {}, Counter()
        if i == at:
            rivals.setdefault(om[i], om[i + 1])
            often[om[i]] += 1
    b = chess.Board()
    if not rivals:
        return Text("", True)
    for m in moves[:at]:
        b.push_uci(m)
    ranked = sorted(rivals, key=lambda m: (-often[m], m))
    other = next((m for m in ranked if rivals[m] != moves[at + 1]), ranked[0])
    ranked = [other] + [m for m in ranked if m != other]
    other_answer = rivals[other]
    here = san_de(b, moves[at])
    names = " oder ".join(san_de(b, m) for m in ranked[:2])
    b_before, alt = b.copy(), b.copy()
    alt.push_uci(other)
    plan = next((r for r in _why(b, moves[at], moves[at + 1:]) if not _generic(r)), None)
    b.push_uci(moves[at])
    answer, why = moves[at + 1], _why(b, moves[at + 1], moves[at + 2:])
    strong = any(not _generic(w) for w in why)
    if "schlägt zurück" in why:
        missing = _missing(b, b_before, me)
        if missing:
            rest = [w for w in why if w != "schlägt zurück"]
            why, strong = [f"schlägt zurück, sonst fehlt dir {missing}"], True
            if rest and len(rest[0]) < 45:
                why = [rest[0], why[0]]
    parts = [f"Statt {names} spielt {_color(not me)} hier {here}" + (f" und {plan}." if plan else "."),
             f"Deine Antwort {san_de(b, answer)}" + (f" {' und '.join(why)}." if why else ".")]
    follow = _followup(b, moves[at + 1:])
    later = follow[0] if follow else None
    compare = f"Den Zug spielst du auch nach {san_de(b_before, other)}." if other_answer == answer else None
    if other_answer != answer:
        compare = f"Nach {san_de(b_before, other)} spielst du dagegen {san_de(alt, other_answer)}."
    threat = None
    if not strong and not (follow and follow[1]):      # ruhiger Zug: Was droht, was verhindert er?
        after = b.copy()
        after.push_uci(answer)
        mine = _null_threat(after, engine, depth) if not after.is_game_over() else None
        theirs = _null_threat(b, engine, depth)
        threat = (f"Danach drohst du {mine}.".replace(" und gewinnt ", " und gewinnst ") if mine
                  else f"{_color(not me)} droht sonst {theirs}." if theirs else None)
    useful = threat or (later if follow and follow[1] and not strong else None)
    return _assemble({"why": " ".join(parts), "threat": threat, "gain": later}, compare, not (strong or useful))



# ---------- Paket ----------
_TEMPTING = re.compile(r"(?:Die Falle: )?\d+[.…](\S+?)\? sieht verlockend aus")
_TO_ENGLISH = str.maketrans({"S": "N", "L": "B", "T": "R", "D": "Q"})


def tempting_move(explain: str | None) -> str | None:
    """Der Fehlzug einer „Falle vermeiden“-Karte steht nur im bisherigen Text; als englische SAN zurück."""
    found = _TEMPTING.match(explain or "")
    return found[1].translate(_TO_ENGLISH) if found else None


def _handwritten(card: dict, mine: dict) -> dict:
    """Handtext: entweder nur „text“ oder Teile (why, threat, caution, gain), optional „mixup“ und „tip“ (Merksatz)."""
    parts = {k: mine["parts"][k] for k in PART_ORDER if mine.get("parts", {}).get(k)}
    if not parts:
        return {**card, "explain": mine["text"]}
    extra = {"mixup": mine["mixup"]} if mine.get("mixup") else {}
    if mine.get("tip"):
        extra["tip"] = mine["tip"]
    return {**card, "explain": " ".join(parts.values()), "explainParts": parts, **extra}


def explain_pack(pack: dict, engine, handwritten: dict[str, dict] | None = None,
                 depth: int = config.EXPLAIN_DEPTH) -> tuple[dict, list[str]]:
    """Neues Paket mit neuen Erklärungen (sonst unverändert) und die IDs der Karten ohne echten Grund."""
    own = handwritten or {}
    cards = [card_from_json(c) for c in pack["cards"]]
    out, weak = [], []
    for raw, card in zip(pack["cards"], cards):
        mine = own.get(card.id)
        base = {k: v for k, v in raw.items() if k not in ("explainParts", "mixup", "tip")}
        if mine and mine["move"] == card.solution[0]:
            out.append(_handwritten(base, mine))
            continue
        new = (explain_line_card(card, cards, engine, depth) if card.type == "line"
               else explain_position(card, cards, engine, tempting_move(card.explain), depth))
        if new.weak:
            weak.append(card.id)
        if not new.text:
            out.append(raw)
            continue
        extra = {"explainParts": new.parts} if new.parts else {}
        out.append({**base, "explain": new.text, **extra, **({"mixup": new.mixup} if new.mixup else {})})
    return {**pack, "cards": out}, weak
