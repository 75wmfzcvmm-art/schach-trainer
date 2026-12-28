"""Gambis Stimme mit ElevenLabs aufnehmen (lokal, nie in der App).

Stimme nzFihrBIvB34imQBuxub (Tobias 2026-12-23, nach Hörprobe). Schlüssel nur aus der Umgebung, nie ins Repo:

    export ELEVENLABS_API_KEY="$(pbpaste)"           # Schlüssel vorher kopieren
    python3 scripts/record_voice.py --count [...]      # nur zählen, kostet nichts
    python3 scripts/record_voice.py                    # Sprüche und Eröffnungs-Führungen → app/public/voice/
    python3 scripts/record_voice.py --accent all       # Sprüche mit starkem Akzent → app/public/voice/<akzent>/
    python3 scripts/record_voice.py --texts            # Merksätze, Erklärungen, feste Sätze → app/public/voice/t/
    python3 scripts/record_voice.py --probe --force    # 8 Hörproben nach ~/Downloads/zugzy-probe/

Aufgenommen wird nur, was neu ist oder sich geändert hat (Text, Stimme, Einstellungen; scripts/voice-manifest.json).
Züge werden vorher in Sprechform gebracht („5.Dh5+“ → „Dame h5, Schach“). Abbrechen und neu starten ist jederzeit möglich.
Der Schlüssel geht per Standardeingabe an curl, nie auf die Kommandozeile.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app" / "public" / "voice"
PROBE = Path.home() / "Downloads" / "zugzy-probe"
VOICE_ID = "nzFihrBIvB34imQBuxub"   # Tobias 2026-12-23 (Jofra NuRyEq0OdD9mMOyd51UZ klang in der Probe nicht gut)
MODEL = "eleven_v4"
FORMAT = "mp3_44100_64"
# Tobias' Hörprobe hieß „…_pvc_s50_sim75_v4“. Etwas ruhiger (stability höher) = weniger überdreht.
SETTINGS = {"stability": 0.55, "similarity_boost": 0.75}
# Gambi mit Akzent (Hörtest 8.12.2026): Tag + Aussprache der Landessprache; einzelne Sprüche mit Wörtern der
# Landessprache aus app/src/data/phrases-accent.json. Tobias 2026-12-23: Akzente sollen stark genug sein.
ACCENTS = {"it": ("Italian", "it"), "fr": ("French", "fr"), "gb": ("British English", "en"),
           "scotland": ("Scottish", "en"), "at": ("Viennese Austrian", "de"), "nordic": ("Swedish", "sv"),
           "in": ("Indian", "en")}
ACCENT_SETTINGS = {"stability": 0.3, "similarity_boost": 0.6}
ACCENT_TAG = "[extremely heavy {} accent]"
# Hörproben mit den neuen, ruhigeren Texten (Vorschlag docs/stimme-jofra.md), dazu eine Erklärung mit Zügen.
PROBE_LINES = [
    ("probe-1-welcome", "Hi, ich bin Gambi. Lass uns zusammen deine Eröffnungen üben."),
    ("probe-2-start", "Dein Gegner hat gerade gepatzt. Findest du die Antwort?"),
    ("probe-3-correct", "Sauber gespielt."),
    ("probe-4-combo", "Schon wieder richtig. Das macht Spaß."),
    ("probe-5-wrong", "Nicht ganz. Schau, was jetzt droht."),
    ("probe-6-shown", "Kein Problem, ich zeig dir den Zug."),
    ("probe-7-done", "Training geschafft. Hat Spaß gemacht mit dir."),
    ("probe-8-erklaerung", "Nach Dame h5 Schach greift deine Dame den König e8 und den Bauern e5 gleichzeitig an. "
                           "Das ist ein Doppelangriff."),
]

MANIFEST = ROOT / "scripts" / "voice-manifest.json"   # Datei → Prüfsumme aus Text, Stimme und Einstellungen
PIECE = {"K": "König", "D": "Dame", "T": "Turm", "L": "Läufer", "S": "Springer"}
MOVE = re.compile(r"(?<![A-Za-zÄÖÜäöüß0-9])(?:\d+\s*(?:\.\.\.|…|\.)\s*)?"
                  r"(?:(?P<castle>0-0-0|O-O-O|0-0|O-O)|(?P<piece>[KDTLS])?(?P<from>[a-h]?[1-8]?)(?P<x>x)?"
                  r"(?P<to>[a-h][1-8])(?:=(?P<promo>[DTLS]))?)(?P<check>[+#])?(?P<note>[!?]{0,2})(?![A-Za-z0-9])")


def text_id(text: str) -> str:
    """FNV-1a (32 Bit) über UTF-8 – dieselbe Rechnung wie textId() in app/src/core/voice.ts."""
    h = 0x811C9DC5
    for b in " ".join(text.split()).encode("utf-8"):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def _move(m: re.Match) -> str:
    rest = m.string[m.end():]
    if m["castle"]:
        long = m["castle"].count("-") == 2
        after_mit = m.string[max(0, m.start() - 4):m.start()] == "mit "
        out = ("langer" if long else "kurzer") + " Rochade" if after_mit else ("lange" if long else "kurze") + " Rochade"
    else:
        who = PIECE.get(m["piece"] or "", "")
        frm = m["from"] or ""
        if m["x"] and not re.search(r"\b[Nn]ach\s*$", m.string[:m.start()]) and re.match(r"\s*(schlägt|nimmt)\s+(den|die|das|dem|zurück|deine[nm]?|seine[nm]?|eine[nm]?|ihn|sie)\b", rest):  # „Sxe5 schlägt den Bauern“ → „Springer nach e5 schlägt …“
            out = f"{who} {frm} nach {m['to']}" if who else f"{frm}-Bauer nach {m['to']}"
        elif m["x"]:
            out = f"{who} {frm} schlägt {m['to']}" if who else f"{frm}-Bauer schlägt {m['to']}"
        else:
            out = f"{who} {frm} {m['to']}" if who else f"{frm}{m['to']}"
        if m["promo"]:
            out += f" und wird {PIECE[m['promo']]}"
    sentence = re.split(r"[.:;!?]", rest, maxsplit=1)[0]
    if m["check"] == "#" and not re.search(r"\bmatt", sentence, re.I):
        out += ", matt"
    elif m["check"] == "+" and "Schach" not in sentence:  # sonst „…, Schach gibt Schach“
        out += " mit Schach" if " nach " in out else ", Schach"  # „Läufer nach f7 mit Schach schlägt …“
    if m["note"] and re.match(r"\s+[A-ZÄÖÜ]", rest):  # „6.Lxc6! Tausch …“ → Pause statt Anschluss
        out += "."
    return " ".join(out.split())


def spoken(text: str) -> str:
    """Schachnotation in Sprechform: „5.Dh5+“ → „Dame h5, Schach“, „4…fxe5“ → „f schlägt e5“, „0-0“ → „kurze Rochade“."""
    return " ".join(MOVE.sub(_move, text).split())


def card_texts() -> list[str]:
    """Alles, was die App zu einer Karte vorliest: Merksatz, Erklärteile, „Nicht verwechseln“, gute Alternativen, feste Sätze."""
    out = json.loads((ROOT / "app/src/data/spoken-lines.json").read_text())
    for f in sorted((ROOT / "app/public/packs").glob("*.json")):
        for c in json.loads(f.read_text()).get("cards", []):
            parts = c.get("explainParts") or {}
            out += [c.get("tip"), parts.get("why"), parts.get("threat"), parts.get("caution"), parts.get("gain"),
                    c.get("mixup")]
    for f in sorted((ROOT / "app/public/notes").glob("*.alts.json")):       # auch gute Züge
        out += [a["text"] for alts in json.loads(f.read_text())["cards"].values() for a in alts]
    seen: dict[str, str] = {}
    for t in out:
        if t and " ".join(t.split()):
            other = seen.setdefault(text_id(t), t)
            assert " ".join(other.split()) == " ".join(t.split()), f"Gleiche Nummer für zwei Texte: {other!r} / {t!r}"
    return list(seen.values())


def stamp(said: str, voice: str, settings: dict) -> str:
    """Prüfsumme des wirklich gesendeten Texts (mit Akzent-Tag und Sprechform), der Stimme und der Einstellungen."""
    return hashlib.sha1(json.dumps([said, voice, MODEL, FORMAT, settings], ensure_ascii=False).encode()).hexdigest()[:12]


def lines() -> list[tuple[str, str]]:
    out = [(p["id"], p["text"]) for p in json.loads((ROOT / "app/src/data/phrases.json").read_text())]
    guide = ROOT / "app/src/data/guide.json"
    if guide.exists():
        for slug, g in json.loads(guide.read_text()).items():
            out.append((f"guide-{slug}-0", g["intro"]))
            out += [(f"guide-{slug}-{i + 1}", m["say"]) for i, m in enumerate(g["moves"])]
    return out


def curl(url: str, key: str, body: dict | None, target: Path | None) -> tuple[str, str]:
    """HTTP über curl; Schlüssel als Kopfzeile über die Standardeingabe (-H @-). Gibt (HTTP-Code, Text) zurück."""
    cmd = ["curl", "-sS", url, "-H", "@-", "-w", "\n%{http_code}"]
    payload = None
    if body is not None:
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
            json.dump(body, f, ensure_ascii=False)
            payload = f.name
        cmd += ["-X", "POST", "-H", "Content-Type: application/json", "--data-binary", f"@{payload}"]
    if target is not None:
        cmd += ["-o", str(target)]
    try:
        r = subprocess.run(cmd, input=f"xi-api-key: {key}\n", capture_output=True, text=True)
    finally:
        if payload:
            os.unlink(payload)
    text, _, code = r.stdout.rpartition("\n")
    return code.strip(), text or r.stderr  # ganz zurückgeben; Fehlerausgaben kürzen selbst


def speak(text: str, target: Path, key: str, voice: str, settings: dict, lang: str) -> str:
    """Ein Satz → MP3. "" bei Erfolg, sonst eine kurze Fehlermeldung (ohne Schlüssel)."""
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format={FORMAT}"
    body = {"text": text, "model_id": MODEL, "voice_settings": settings, "language_code": lang}
    code, err = curl(url, key, body, target)
    if code == "200" and target.exists() and target.stat().st_size > 1000:
        return ""
    detail = ""
    if target.exists():
        detail = target.read_text(errors="replace")[:300]  # bei Fehlern schickt ElevenLabs JSON statt MP3
        target.unlink()
    return f"HTTP {code or '?'} {err.strip()[:200]} {detail}".strip()


def find(name: str, key: str) -> int:
    code, body = curl(f"https://api.elevenlabs.io/v2/voices?search={urllib.parse.quote(name)}", key, None, None)
    if code != "200":
        print(f"Fehler HTTP {code}: {body[:200]}", file=sys.stderr)
        return 1
    voices = json.loads(body).get("voices", [])
    for v in voices:
        print(f'{v["voice_id"]}  {v["name"]}')
    if not voices:
        print("Keine Stimme mit diesem Namen in deinem Konto gefunden.")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--accent", choices=sorted(ACCENTS) + ["all"], help="Gambis Sprüche mit Akzent nach voice/<akzent>/")
    ap.add_argument("--texts", action="store_true", help="Erklärungen, Merksätze und feste Sätze nach voice/t/")
    ap.add_argument("--count", action="store_true", help="nur zählen, was aufgenommen würde (kostet nichts)")
    ap.add_argument("--prune", action="store_true", help="mit --texts: Aufnahmen löschen, deren Text es nicht mehr gibt")
    ap.add_argument("--find", metavar="NAME", help="Voice-ID einer Stimme im eigenen Konto suchen")
    ap.add_argument("--probe", action="store_true", help=f"nur Hörproben nach {PROBE}")
    a = ap.parse_args()
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if a.find:
        return find(a.find, key) if key else 2
    voice = os.environ.get("ZUGZY_VOICE_ID", "").strip() or VOICE_ID
    if a.probe:
        jobs = [(PROBE / f"{i}.mp3", t, None) for i, t in PROBE_LINES]
    elif a.texts:
        jobs = [(OUT / "t" / f"{text_id(t)}.mp3", t, None) for t in card_texts()]
    elif a.accent:
        jobs = []
        for acc in (sorted(ACCENTS) if a.accent == "all" else [a.accent]):
            own = json.loads((ROOT / "app/src/data/phrases-accent.json").read_text()).get(acc, {})
            jobs += [(OUT / acc / f"{i}.mp3", own.get(i, t), acc) for i, t in lines() if not i.startswith("guide-")]
    else:
        jobs = [(OUT / f"{i}.mp3", t, None) for i, t in lines()]
    if a.only:
        jobs = [j for j in jobs if j[0].stem in a.only]
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    rel = lambda path: str(path.relative_to(OUT)) if path.is_relative_to(OUT) else None
    sett = lambda acc: ACCENT_SETTINGS if acc else SETTINGS
    said = lambda text, acc: f"{ACCENT_TAG.format(ACCENTS[acc][0])} {text}" if acc else spoken(text)
    def fresh(path: Path, text: str, acc: str | None) -> bool:
        return path.exists() and rel(path) is not None and manifest.get(rel(path)) == stamp(said(text, acc), voice, sett(acc))
    if a.prune:
        keep = {rel(p) for p, _, _ in jobs}
        folder = OUT / "t"
        old = [f for f in folder.glob("*.mp3") if rel(f) not in keep] if a.texts else []
        for f in old:
            f.unlink()
            manifest.pop(rel(f), None)
        MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=0, sort_keys=True) + "\n")
        print(f"{len(old)} alte Aufnahmen gelöscht (Texte gibt es nicht mehr).")
        return 0
    todo = [j for j in jobs if a.force or not fresh(*j)]
    print(f"{len(todo)} Aufnahmen, {sum(len(said(t, c)) for _, t, c in todo)} Zeichen (Guthaben) → {OUT if not a.probe else PROBE}")
    if a.count:
        return 0
    if not key:
        print('ELEVENLABS_API_KEY fehlt. Schlüssel kopieren, dann: export ELEVENLABS_API_KEY="$(pbpaste)"', file=sys.stderr)
        return 2
    failed = 0
    for n, (path, text, acc) in enumerate(todo, 1):
        path.parent.mkdir(parents=True, exist_ok=True)
        err = speak(said(text, acc), path, key, voice, sett(acc), ACCENTS[acc][1] if acc else "de")
        failed += bool(err)
        print(f"[{n}/{len(todo)}] {path.parent.name}/{path.stem}: {'ok' if not err else 'FEHLER ' + err}", flush=True)
        if not err and rel(path):   # nach jeder Aufnahme sichern: Abbrechen kostet nichts doppelt
            manifest[rel(path)] = stamp(said(text, acc), voice, sett(acc))
            MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=0, sort_keys=True) + "\n")
        if err and ("401" in err or "invalid_api_key" in err or "quota" in err):
            print("Abgebrochen: Schlüssel falsch oder Guthaben aufgebraucht. Fertige Dateien bleiben.", file=sys.stderr)
            return 1
    print("Fertig." if not failed else f"{failed} fehlgeschlagen – nochmal starten, fertige werden übersprungen.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
