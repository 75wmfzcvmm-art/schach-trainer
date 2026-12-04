"""Kommandozeile: python -m generator <befehl> ..."""
from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

from . import config
from .cards import write_cards
from .engine import Stockfish, find_stockfish
from .explorer import Explorer, load_token, ratings_for_range
from .keymoves import find_key_move_cards, load_overrides
from .openings import export_openings_json, find_opening, load_openings, named_positions, variation_name
from .puzzles import build_motif_packs
from .traps import find_avoid_cards, find_line_cards, find_punish_cards, walk_tree
from .variants import core_squares, make_variants

ROOT = Path(__file__).resolve().parent.parent
OPENINGS_DIR = ROOT / "data" / "openings"


def make_engine(depth: int):
    return Stockfish(find_stockfish(), depth=depth)


def make_explorer():
    return Explorer(ROOT / "generator" / "cache.sqlite", load_token(ROOT / ".env"))


def _slug(name: str) -> str:
    return "".join(c if c.isalnum() else "_" for c in name).strip("_")


def _rating(text: str) -> tuple[int, int]:
    lo, hi = text.split("-")
    lo, hi = int(lo), int(hi)
    if lo > hi:
        raise ValueError
    return lo, hi


def cmd_generate(a) -> int:
    try:
        rating = _rating(a.rating)
    except ValueError:
        print("Rating bitte als Bereich angeben, z. B. --rating 1400-1800", file=sys.stderr)
        return 1
    config.MAX_PLY = 2 * a.bis_zug
    try:
        all_openings = load_openings(OPENINGS_DIR)
        opening = find_opening(all_openings, a.eroeffnung)
    except ValueError as e:
        print(e, file=sys.stderr)
        return 1
    side = "white" if a.farbe == "weiss" else "black"
    ratings = ratings_for_range(*rating)
    out = Path(a.out or f"{_slug(opening.name)}_{a.farbe}.cards.json")
    print(f"Eröffnung: {opening.name} ({opening.eco}) · du spielst {a.farbe} · Gegner {rating[0]}–{rating[1]}")
    t0 = time.time()
    engine = make_engine(a.tiefe)
    explorer = make_explorer()
    try:
        print("1/4 Eröffnungsbaum …", flush=True)
        nodes = []
        for n in walk_tree(opening, side, explorer, ratings):
            nodes.append(n)
            if len(nodes) % 25 == 0:
                print(f"    {len(nodes)} Stellungen", flush=True)
        print(f"    {len(nodes)} Stellungen im Baum")
        print("2/4 Fallen …", flush=True)
        punish = find_punish_cards(nodes, engine, opening, side)
        avoid = find_avoid_cards(nodes, engine, explorer, opening, side, ratings) if a.falle_vermeiden else []
        print(f"    {len(punish)} Fallen bestrafen, {len(avoid)} Fallen vermeiden")
        print("3/4 Schlüsselzüge …", flush=True)
        keys = find_key_move_cards(nodes, engine, explorer, opening, side, load_overrides(ROOT / "keymoves.override.json"))
        print(f"    {len(keys)} Schlüsselzüge")
        lines = find_line_cards(nodes, opening, side)
        print(f"    {len(lines)} Linien")
        base = punish + avoid + keys + lines
        names = named_positions(all_openings)
        for c in base:
            c.core_squares = core_squares(c)
            seen = c.history + ([c.setup_move] if c.setup_move else []) if c.type != "line" else \
                ([c.setup_move] if c.setup_move else []) + c.solution
            c.variation = variation_name(seen, names) or opening.name
        if not base:
            reason = (f"Baum hat nur {len(nodes)} Stellungen – Rating-Bereich verbreitern oder andere Variante wählen."
                      if len(nodes) < 20 else "Keine Stellung erfüllt die Kriterien.")
            print(f"0 Karten erzeugt. {reason}")
            return 2
        write_cards(base, out)
        print(f"    Grundkarten gespeichert → {out}")
        print("4/4 Varianten …", flush=True)
        variants = []
        try:
            for i, c in enumerate(punish, 1):
                variants += make_variants(c, engine, a.varianten, seed=a.seed)
                write_cards(base + variants, out)
                print(f"    {i}/{len(punish)} Karten, {len(variants)} Varianten", flush=True)
        except KeyboardInterrupt:
            write_cards(base + variants, out)
            print(f"\nAbgebrochen. {len(base) + len(variants)} fertige Karten sind gespeichert → {out}")
            return 130
    except KeyboardInterrupt:
        print("\nAbgebrochen. Bisherige Abfragen sind gespeichert, ein neuer Lauf macht dort weiter.")
        return 130
    except RuntimeError as e:
        print(f"\n{e}", file=sys.stderr)
        return 3
    finally:
        close = getattr(engine, "close", None)
        if close:
            close()
    cards = base + variants
    fails = sum(1 for v in variants if not v.works)
    write_cards(cards, out)
    print(f"{len(cards)} Karten: {len(punish) + len(avoid)} Fallen, {len(keys)} Schlüsselzüge, {len(lines)} Linien, "
          f"{len(variants)} Varianten ({fails} geht nicht) → {out}  [{time.time() - t0:.0f} s]")
    return 0


def cmd_openings(a) -> int:
    out = Path(a.out)
    export_openings_json(load_openings(OPENINGS_DIR), out)
    print(f"Eröffnungsliste → {out}")
    return 0


def cmd_motif_packs(a) -> int:
    counts = build_motif_packs(Path(a.puzzles), Path(a.out), per_family=a.pro_familie)
    print(f"{len(counts)} Eröffnungsfamilien, {sum(counts.values())} Motiv-Karten → {a.out}")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="python -m generator", description="Karten für den Schach-Muster-Trainer")
    sub = p.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("generate", help="Fallen, Schlüsselzüge und Varianten für eine Eröffnung")
    g.add_argument("--eroeffnung", required=True)
    g.add_argument("--farbe", choices=["weiss", "schwarz"], required=True)
    g.add_argument("--rating", required=True, help="Bereich der Gegner, z. B. 1400-1800")
    g.add_argument("--varianten", type=int, default=20, help="Varianten pro Falle")
    g.add_argument("--tiefe", type=int, default=config.DEPTH)
    g.add_argument("--bis-zug", type=int, default=config.MAX_PLY // 2, help="Bis zu welchem Zug gesucht wird (Standard 10)")
    g.add_argument("--seed", type=int, default=0)
    g.add_argument("--out")
    g.add_argument("--falle-vermeiden", action="store_true")
    g.set_defaults(fn=cmd_generate)
    o = sub.add_parser("openings", help="Eröffnungsliste für die App schreiben")
    o.add_argument("--out", default=str(ROOT / "app" / "public" / "openings.json"))
    o.set_defaults(fn=cmd_openings)
    m = sub.add_parser("motiv-packs", help="Motiv-Pakete aus der Puzzle-Datenbank")
    m.add_argument("--puzzles", required=True)
    m.add_argument("--out", default=str(ROOT / "app" / "public" / "motifs"))
    m.add_argument("--pro-familie", type=int, default=300)
    m.set_defaults(fn=cmd_motif_packs)
    a = p.parse_args(argv)
    return a.fn(a)


if __name__ == "__main__":
    sys.exit(main())
