"""Kartenpakete und Index schreiben (Design §7.9)."""
from __future__ import annotations

import hashlib
import json
import re
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

from .invariants import Entry, check_card
from .explain import explain_card
from .ids import task_epd
from .model import PACK_VERSION, Card, card_to_json

INDEX_VERSION = 2   # Format von packs/index.json (unabhängig vom Paketformat)
from .openings import Opening, find_opening, variation_name


def _path_to_task(c: Card) -> list[str]:
    if c.type == "line":
        return ([c.setup_move] if c.setup_move else []) + c.solution
    return c.history + ([c.setup_move] if c.setup_move else [])


def build_pack(entry: Entry, cards: list[Card], openings: list[Opening], report: list[str] | None = None,
               allow_motifs: bool = False) -> dict:
    report = report if report is not None else []
    kept: dict[str, Card] = {}
    # „Falle vermeiden“ erklärt dieselbe Stellung oft besser als ein schlichter Schlüsselzug-Satz.
    avoid_text = {task_epd(c.fen, c.setup_move): c.explain for c in cards if c.type == "trap_avoid" and c.explain}
    for c in sorted(cards, key=lambda c: c.base_id is not None):     # Grundkarten zuerst
        if c.type == "motif" and not allow_motifs:
            report.append(f"{c.id}: verworfen – Motive werden separat erzeugt")
            continue
        if c.id in kept:
            continue
        c.entry, c.opening_name = entry.slug, entry.name
        c.variation = variation_name(_path_to_task(c), openings) or entry.name
        if c.base_id and c.base_id not in kept:
            report.append(f"{c.id}: verworfen – Grundkarte {c.base_id} fehlt")
            continue
        if not c.explain:
            c.explain = explain_card(c)
        if c.type == "key_move" and c.explain and re.fullmatch(r"Der Schlüsselzug ist \S+\.", c.explain):
            c.explain = avoid_text.get(task_epd(c.fen, c.setup_move), c.explain)
        errors = check_card(c)
        if errors:
            report.extend(f"verworfen – {e}" for e in errors)
            continue
        kept[c.id] = c
    return {"version": PACK_VERSION, "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "entry": {"slug": entry.slug, "name": entry.name, "color": entry.color},
            "cards": [card_to_json(c) for c in kept.values()]}


def write_pack(out_dir: Path | str, pack: dict) -> Path:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    path = out / f"{pack['entry']['slug']}.json"
    path.write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")))
    return path


def write_motif_pack(out_dir: Path | str, pack: dict) -> Path:
    """Motivpaket im normalen Kartenformat, separat vom Pack-Verzeichnis ablegen."""
    return write_pack(out_dir, pack)


def update_motifs_index(out_dir: Path | str, catalog: list[Entry]) -> Path:
    """Index der vorhandenen Motivdateien; leere Einträge werden ausgelassen."""
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    index = {}
    for entry in catalog:
        path = out / f"{entry.slug}.json"
        if not path.exists():
            continue
        raw = path.read_bytes()
        pack = json.loads(raw)
        count = sum(card.get("type") == "motif" for card in pack.get("cards", []))
        if count:
            index[entry.slug] = {"hash": hashlib.sha256(raw).hexdigest(), "count": count}
    target = out / "index.json"
    target.write_text(json.dumps(index, ensure_ascii=False, indent=1))
    return target


def update_index(out_dir: Path | str, catalog: list[Entry], openings: list[Opening] | None = None,
                 notes_dir: Path | str | None = None) -> Path:
    out = Path(out_dir)
    notes = Path(notes_dir) if notes_dir else out.parent / "notes"
    entries = []
    for e in catalog:
        path = out / f"{e.slug}.json"
        item = {"slug": e.slug, "name": e.name, "color": e.color, "counts": {}, "generated": "", "hash": "",
                "moves": find_opening(e.opening, openings).moves if openings else []}
        if path.exists():
            raw = path.read_bytes()
            pack = json.loads(raw)
            item.update(counts=dict(Counter(c["type"] for c in pack["cards"])), generated=pack["generated"],
                        hash=hashlib.sha256(raw).hexdigest())
            note_file = notes / f"{e.slug}.json"
            if note_file.exists():
                item["notes"] = hashlib.sha256(note_file.read_bytes()).hexdigest()
        entries.append(item)
    path = out / "index.json"
    path.write_text(json.dumps({"version": INDEX_VERSION, "entries": entries}, ensure_ascii=False, indent=1) + "\n")
    return path
