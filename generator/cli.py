"""Kommandozeile: python -m generator <befehl> …"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path
from typing import Callable

from . import config
from .alts import pack_alts
from .engine import StockfishEngine, find_stockfish
from .explorer import Explorer, load_token
from .invariants import Entry, check_pack, load_catalog
from .keymoves import find_key_moves
from .levels import add_levels
from .lines import find_lines
from .model import Card, card_from_json, card_to_json
from .motifs import fetch_histories, motif_cards, opening_tag, select_puzzles
from .openings import export_app_openings, find_opening, load_openings
from .notes import build_notes
from .packs import build_pack, update_index, write_pack, update_motifs_index, write_motif_pack
from .similar import find_similar
from .traps import find_trap_avoid, find_trap_punish
from .tree import walk_tree
from .unique import unique_pack
from .why import explain_pack
from .linien import load_spec, merge, merge_notes, spec_cards

ROOT = Path(__file__).resolve().parents[1]
PACKS = ROOT / "app" / "public" / "packs"
NOTES = ROOT / "app" / "public" / "notes"
CACHE = ROOT / ".cache"
HANDWRITTEN = ROOT / "data" / "explain"     # von Hand geschriebene Erklärungen: {Karten-ID: {move, text}}


def generate_entry(entry: Entry, explorer, engine, openings, puzzles: Path | None = None,
                   depth: int = config.DEPTH, save: Callable[[list[Card]], None] = lambda c: None,
                   log: Callable[[str], None] = print) -> list[Card]:
    opening = find_opening(entry.opening, openings)
    log(f"{entry.name} ({entry.color}): Baum aufbauen …")
    nodes = walk_tree(opening, entry.color, explorer, engine)
    log(f"  {len(nodes)} Stellungen")
    cards: list[Card] = []
    for label, finder in [("Fallen bestrafen", lambda: find_trap_punish(nodes, engine, entry.color, depth)),
                          ("Fallen vermeiden", lambda: find_trap_avoid(nodes, engine, explorer, entry.color, depth)),
                          ("Schlüsselzüge", lambda: find_key_moves(nodes, explorer, engine, entry.color, depth)),
                          ("Linien", lambda: find_lines(nodes, entry.color))]:
        found = finder()
        log(f"  {label}: {len(found)}")
        cards += found
        save(cards)
    bases = [c for c in cards if c.type in ("trap_punish", "key_move")]
    for i, base in enumerate(bases, 1):
        similar = find_similar(base, nodes, engine)
        log(f"  Ähnliche Stellungen {i}/{len(bases)} ({base.solution[0]}): "
            f"{sum(c.works for c in similar)} geht, {sum(not c.works for c in similar)} geht nicht")
        cards += similar
        save(cards)
    return cards


def run_generate(entries: list[Entry], out_dir: Path, openings, explorer, engine, puzzles: Path | None = None,
                 generate: Callable = generate_entry, catalog: list[Entry] | None = None) -> int:
    failed = []
    for entry in entries:
        report: list[str] = []

        def save(cards: list[Card], entry=entry) -> None:
            pack = build_pack(entry, list(cards), openings, [])
            if pack["cards"]:
                write_pack(out_dir, pack)

        try:
            cards = generate(entry, explorer=explorer, engine=engine, openings=openings, puzzles=puzzles, save=save)
        except KeyboardInterrupt:
            print("Abgebrochen – Zwischenstand ist gespeichert.")
            raise
        except (RuntimeError, ValueError, OSError) as e:
            print(f"FEHLER bei {entry.name}: {e}", file=sys.stderr)
            failed.append(entry.slug)
            continue
        pack = build_pack(entry, cards, openings, report)
        if not pack["cards"]:
            print(f"FEHLER bei {entry.name}: keine gültigen Karten – Paket wird nicht veröffentlicht.", file=sys.stderr)
            failed.append(entry.slug)
            continue
        pack, changed = unique_pack(add_levels(pack, openings))
        report += changed
        if engine:
            pack, _ = explain_pack(pack, engine, load_handwritten(entry.slug))
        write_pack(out_dir, pack)
        counts = Counter(c["type"] for c in pack["cards"])
        print(f"{entry.slug}: {len(pack['cards'])} Karten {dict(counts)}; verworfen: {len(report)}")
        for line in report[:20]:
            print(f"  {line}")
    update_index(out_dir, catalog or entries, openings)
    return 3 if failed else 0


def load_handwritten(slug: str, folder: Path = HANDWRITTEN) -> dict[str, dict]:
    path = folder / f"{slug}.json"
    return json.loads(path.read_text()) if path.exists() else {}


def run_explain(entries: list[Entry], packs_dir: Path, openings, engine, catalog: list[Entry],
                handwritten: Path = HANDWRITTEN) -> int:
    """Erklärtexte und Stufen fertiger Pakete erneuern und Widersprüche auflösen (unique.py); sonst bleiben Karten gleich."""
    failed = False
    for e in entries:
        path = packs_dir / f"{e.slug}.json"
        if not path.exists():
            print(f"{e.slug}: kein Paket – übersprungen", flush=True)
            continue
        pack, changed = unique_pack(add_levels(json.loads(path.read_text()), openings))
        for line in changed:
            print(f"  {line}", flush=True)
        new, weak = explain_pack(pack, engine, load_handwritten(e.slug, handwritten))
        errors = check_pack(new)
        if errors:
            print(f"FEHLER bei {e.slug}: {errors[:3]} – Paket bleibt unverändert", file=sys.stderr, flush=True)
            failed = True
            continue
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(new, ensure_ascii=False, separators=(",", ":")))
        tmp.replace(path)
        update_index(packs_dir, catalog, openings)
        print(f"{e.slug}: {len(new['cards'])} Karten erklärt, ohne klaren Grund: {len(weak)} {' '.join(weak)}", flush=True)
    return 3 if failed else 0


def run_linien(entry: Entry, packs_dir: Path, notes_dir: Path, openings, engine, catalog: list[Entry], specs: Path | None = None,
               handwritten: Path = HANDWRITTEN) -> int:
    """Handverlesene Linien aus data/linien/ ergänzen (ohne Lichess); vorhandene Karten und Notizen bleiben gleich."""
    spec = load_spec(entry.slug, specs) if specs else load_spec(entry.slug)
    if not spec:
        print(f"{entry.slug}: keine Datei in data/linien/", file=sys.stderr)
        return 2
    path, notes_path = packs_dir / f"{entry.slug}.json", notes_dir / f"{entry.slug}.json"
    old = json.loads(path.read_text()) if path.exists() else None
    cards, errors = merge(old, spec_cards(spec, entry, openings), spec, engine)
    base = old or {**build_pack(entry, [], openings), "cards": []}
    pack = {**base, "cards": [*base["cards"], *(card_to_json(c) for c in cards)]}
    pack, changed = unique_pack(add_levels(pack, openings))
    errors += changed
    if not errors:
        pack, weak = explain_pack(pack, engine, load_handwritten(entry.slug, handwritten))
        errors = check_pack(pack)
    if errors:
        print(f"FEHLER bei {entry.slug} – Paket bleibt unverändert:", *errors, sep="\n  ", file=sys.stderr)
        return 3
    notes = json.loads(notes_path.read_text()) if notes_path.exists() else None
    notes = merge_notes(notes, entry.slug, [card_from_json(c) for c in pack["cards"]], spec)
    notes_path.write_text(json.dumps(notes, ensure_ascii=False, separators=(",", ":")))
    write_pack(packs_dir, pack)
    update_index(packs_dir, catalog, openings, notes_dir)
    print(f"{entry.slug}: {len(cards)} neue Karten, jetzt {len(pack['cards'])}; ohne klaren Grund: {' '.join(weak) or '–'}")
    return 0


def run_alts(entries: list[Entry], packs_dir: Path, out: Path, engine) -> int:
    """Auch gute Züge je Karte (notes/<slug>.alts.json); die Pakete bleiben unverändert."""
    for e in entries:
        path = packs_dir / f"{e.slug}.json"
        if not path.exists():
            print(f"{e.slug}: kein Paket – übersprungen", flush=True)
            continue
        data, weak = pack_alts(json.loads(path.read_text()), e.slug, engine)
        tmp = out / f"{e.slug}.alts.tmp"
        tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
        tmp.replace(out / f"{e.slug}.alts.json")
        print(f"{e.slug}: {len(data['cards'])} Karten, {sum(map(len, data['cards'].values()))} Züge, ohne Text: {len(weak)}", flush=True)
    return 0


def run_motifs(entries: list[Entry], out_dir: Path, openings, puzzles: Path, catalog: list[Entry],
               generate: Callable | None = None) -> int:
    """Nur Motivkarten erzeugen und einen unabhängigen Motivindex pflegen."""
    failed = False
    for entry in entries:
        try:
            if generate:
                cards = generate(entry)
            else:
                picked = select_puzzles(puzzles, opening_tag(entry.opening), entry.color)
                histories = fetch_histories([p.game_id for p in picked], token=load_token(ROOT / ".env"))
                cards = motif_cards(picked, histories)
            report: list[str] = []
            pack = build_pack(entry, [c for c in cards if c.type == "motif"], openings, report, allow_motifs=True)
            if pack["cards"]:
                write_motif_pack(out_dir, pack)
                print(f"{entry.slug}: {len(pack['cards'])} Motive")
            else:
                (out_dir / f"{entry.slug}.json").unlink(missing_ok=True)
                print(f"{entry.slug}: keine Motive")
            for line in report:
                print(f"  {line}")
        except (RuntimeError, ValueError, OSError) as e:
            print(f"FEHLER bei {entry.name}: {e}", file=sys.stderr)
            failed = True
    update_motifs_index(out_dir, catalog)
    return 3 if failed else 0


def _tools():
    token = load_token(ROOT / ".env")
    CACHE.mkdir(exist_ok=True)
    explorer = Explorer(token, CACHE / "explorer.sqlite")
    engine = StockfishEngine(find_stockfish(), CACHE / "engine.sqlite")
    return explorer, engine


def run_notes(entries: list[Entry], packs_dir: Path, out_dir: Path, openings, explorer, engine,
              catalog: list[Entry], depth: int = config.DEPTH) -> int:
    """Erklärungsdatei je Eröffnung mit fertigem Paket schreiben, danach den Index aktualisieren."""
    out_dir.mkdir(parents=True, exist_ok=True)
    for e in entries:
        pack_file = packs_dir / f"{e.slug}.json"
        if not pack_file.exists():
            print(f"{e.slug}: kein Paket – übersprungen", flush=True)
            continue
        notes = build_notes(json.loads(pack_file.read_text()), explorer, engine, depth)
        (out_dir / f"{e.slug}.json").write_text(json.dumps(notes, ensure_ascii=False, separators=(",", ":")))
        warn = sum(len(n.get("warn", [])) for n in notes["notes"].values())
        print(f"{e.slug}: {len(notes['variations'])} Varianten, {len(notes['notes'])} Züge, {warn} Warnungen", flush=True)
    update_index(packs_dir, catalog, openings, notes_dir=out_dir)
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m generator")
    sub = ap.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("generate", help="Kartenpakete erzeugen")
    who = g.add_mutually_exclusive_group(required=True)
    who.add_argument("--entry")
    who.add_argument("--all", action="store_true")
    who.add_argument("--repertoire", action="store_true", help="nur die 6 Repertoire-Eröffnungen")
    g.add_argument("--out", type=Path, default=PACKS)
    g.add_argument("--puzzles", type=Path)
    m = sub.add_parser("motifs", help="Motivkarten unabhängig von den Paketen erzeugen")
    mwho = m.add_mutually_exclusive_group(required=True)
    mwho.add_argument("--entry")
    mwho.add_argument("--all", action="store_true")
    mwho.add_argument("--repertoire", action="store_true", help="nur die 6 Repertoire-Eröffnungen")
    m.add_argument("--puzzles", type=Path, required=True)
    m.add_argument("--out", type=Path, default=ROOT / "app" / "public" / "motifs")
    c = sub.add_parser("check", help="Paketdatei prüfen")
    c.add_argument("file", type=Path)
    o = sub.add_parser("openings", help="Eröffnungsliste für die App schreiben")
    o.add_argument("--out", type=Path, default=ROOT / "app" / "public" / "openings.json")
    sub.add_parser("list", help="Katalog-Slugs als JSON (für den Workflow)").add_argument(
        "--select", default="all", help="all | repertoire | <slug>")
    n = sub.add_parser("notes", help="Zug-Erklärungen je Eröffnung aus den fertigen Paketen erzeugen")
    nwho = n.add_mutually_exclusive_group(required=True)
    nwho.add_argument("--entry")
    nwho.add_argument("--all", action="store_true")
    n.add_argument("--packs", type=Path, default=PACKS)
    n.add_argument("--out", type=Path, default=NOTES)
    x = sub.add_parser("explain", help="Nur die Erklärtexte der fertigen Pakete erneuern (ohne Lichess)")
    xwho = x.add_mutually_exclusive_group(required=True)
    xwho.add_argument("--entry")
    xwho.add_argument("--all", action="store_true")
    x.add_argument("--packs", type=Path, default=PACKS)
    li = sub.add_parser("linien", help="Handverlesene Linien aus data/linien/ ergänzen (ohne Lichess)")
    li.add_argument("--entry", required=True)
    li.add_argument("--packs", type=Path, default=PACKS)
    li.add_argument("--notes", type=Path, default=NOTES)
    al = sub.add_parser("alts", help="Auch gute Züge je Karte aus den fertigen Paketen (ohne Lichess)")
    alwho = al.add_mutually_exclusive_group(required=True)
    alwho.add_argument("--entry")
    alwho.add_argument("--all", action="store_true")
    al.add_argument("--packs", type=Path, default=PACKS)
    al.add_argument("--out", type=Path, default=NOTES)
    m = sub.add_parser("measure-similar", help="Ähnliche Stellungen je Muster zählen")
    m.add_argument("--entry", required=True)
    m.add_argument("--report", type=Path)
    args = ap.parse_args(argv)

    if args.cmd == "check":
        errors = check_pack(json.loads(args.file.read_text()))
        for e in errors:
            print(e)
        print(f"{len(errors)} Verstöße")
        return 1 if errors else 0
    if args.cmd == "openings":
        export_app_openings(args.out, load_openings())
        print(f"geschrieben: {args.out}")
        return 0

    catalog = load_catalog(ROOT / "catalog.json")
    by_slug = {e.slug: e for e in catalog}
    if args.cmd == "list":
        sel = args.select
        chosen = catalog if sel == "all" else [e for e in catalog if e.repertoire] if sel == "repertoire" \
            else [by_slug[s] for s in sel.split(",") if s in by_slug]
        print(json.dumps([e.slug for e in chosen]))
        return 0 if chosen else 2
    slug = getattr(args, "entry", None)
    if slug and slug not in by_slug:
        print(f"Unbekannter Eintrag {slug}. Bekannt: {', '.join(by_slug)}", file=sys.stderr)
        return 2
    openings = load_openings()
    if args.cmd == "motifs":
        entries = catalog if args.all else [e for e in catalog if e.repertoire] if args.repertoire else [by_slug[slug]]
        return run_motifs(entries, args.out, openings, args.puzzles, catalog)
    if args.cmd == "alts":
        CACHE.mkdir(exist_ok=True)
        engine = StockfishEngine(find_stockfish(), CACHE / "alts.sqlite")
        try:
            return run_alts(catalog if args.all else [by_slug[slug]], args.packs, args.out, engine)
        finally:
            engine.close()
    if args.cmd == "linien":
        CACHE.mkdir(exist_ok=True)
        engine = StockfishEngine(find_stockfish(), CACHE / "linien.sqlite")
        try:
            return run_linien(by_slug[slug], args.packs, args.notes, openings, engine, catalog)
        finally:
            engine.close()
    if args.cmd == "explain":
        CACHE.mkdir(exist_ok=True)
        engine = StockfishEngine(find_stockfish(), CACHE / "explain.sqlite")
        try:
            return run_explain(catalog if args.all else [by_slug[slug]], args.packs, openings, engine, catalog)
        finally:
            engine.close()
    explorer, engine = _tools()
    try:
        if args.cmd == "notes":
            entries = catalog if args.all else [by_slug[slug]]
            return run_notes(entries, args.packs, args.out, openings, explorer, engine, catalog)
        if args.cmd == "generate":
            entries = catalog if args.all else [e for e in catalog if e.repertoire] if args.repertoire \
                else [by_slug[slug]]
            if args.puzzles:
                print("Motive werden separat mit dem Befehl motifs erzeugt", file=sys.stderr)
            return run_generate(entries, args.out, openings, explorer, engine, None, catalog=catalog)
        return measure_similar(by_slug[slug], openings, explorer, engine, args.report)
    finally:
        engine.close()


def measure_similar(entry: Entry, openings, explorer, engine, report: Path | None) -> int:
    nodes = walk_tree(find_opening(entry.opening, openings), entry.color, explorer, engine)
    bases = find_trap_punish(nodes, engine, entry.color) + find_key_moves(nodes, explorer, engine, entry.color)
    rows = []
    for b in bases:
        sim = find_similar(b, nodes, engine)
        rows.append((b.type, b.solution[0], sum(c.works for c in sim), sum(not c.works for c in sim)))
    avg = sum(w + f for _, _, w, f in rows) / len(rows) if rows else 0.0
    lines = [f"# Messlauf ähnliche Stellungen – {entry.name} ({entry.color})", "",
             f"Stellungen im Baum: {len(nodes)} · Grundkarten: {len(rows)} · Schnitt je Muster: {avg:.2f}", "",
             "| Typ | Musterzug | geht | geht nicht |", "|---|---|---|---|"]
    lines += [f"| {t} | {m} | {w} | {f} |" for t, m, w, f in rows]
    text = "\n".join(lines) + "\n"
    print(text)
    if report:
        report.write_text(text)
    return 0
