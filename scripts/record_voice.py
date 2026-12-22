"""Gambis Sprüche mit ElevenLabs aufnehmen (lokal, nie in der App).

Stimme: „Jofra – Expressive & Neutral Narrator“ (Tobias 2026-12-21: Begeisterung ja, aber nicht nervig).
Schlüssel und Voice-ID nur aus der Umgebung, nie ins Repo:

    export ELEVENLABS_API_KEY="$(pbpaste)"           # Schlüssel vorher kopieren
    python3 scripts/record_voice.py --find Jofra       # zeigt die Voice-ID der Stimme
    export ZUGZY_VOICE_ID=…                           # die angezeigte ID
    python3 scripts/record_voice.py --probe --force    # 8 Hörproben nach ~/Downloads/zugzy-probe/
    python3 scripts/record_voice.py [--force] [--only ID …]

Liest app/src/data/phrases.json (und app/src/data/guide.json) und schreibt app/public/voice/<id>.mp3.
Vorhandene Dateien werden übersprungen. Der Schlüssel geht per Standardeingabe an curl, nie auf die Kommandozeile.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app" / "public" / "voice"
PROBE = Path.home() / "Downloads" / "zugzy-probe"
MODEL = "eleven_v4"
FORMAT = "mp3_44100_64"
# Tobias' Hörprobe hieß „…_pvc_s50_sim75_v4“. Etwas ruhiger (stability höher) = weniger überdreht.
SETTINGS = {"stability": 0.55, "similarity_boost": 0.75}
# Gambi mit Akzent (Hörtest 8.12.2026): Tag + Aussprache der Landessprache; einzelne Sprüche mit Wörtern der
# Landessprache aus app/src/data/phrases-accent.json. Mit Jofra milder als früher („extremely heavy“ klang nervig).
ACCENTS = {"it": ("Italian", "it"), "fr": ("French", "fr"), "gb": ("British English", "en"),
           "scotland": ("Scottish", "en"), "at": ("Viennese Austrian", "de"), "nordic": ("Swedish", "sv"),
           "in": ("Indian", "en")}
ACCENT_SETTINGS = {"stability": 0.4, "similarity_boost": 0.7}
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
    ap.add_argument("--accent", choices=sorted(ACCENTS), help="nur Gambis Sprüche, mit Akzent, nach voice/<akzent>/")
    ap.add_argument("--find", metavar="NAME", help="Voice-ID einer Stimme im eigenen Konto suchen")
    ap.add_argument("--probe", action="store_true", help=f"nur Hörproben nach {PROBE}")
    a = ap.parse_args()
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not key:
        print('ELEVENLABS_API_KEY fehlt. Schlüssel kopieren, dann: export ELEVENLABS_API_KEY="$(pbpaste)"', file=sys.stderr)
        return 2
    if a.find:
        return find(a.find, key)
    voice = os.environ.get("ZUGZY_VOICE_ID", "").strip()
    if not voice:
        print("ZUGZY_VOICE_ID fehlt. Erst: python3 scripts/record_voice.py --find Jofra", file=sys.stderr)
        return 2
    out = PROBE if a.probe else (OUT / a.accent if a.accent else OUT)
    out.mkdir(parents=True, exist_ok=True)
    source = [(i, t) for i, t in lines() if not (a.accent and i.startswith("guide-"))]
    if a.accent:
        own = json.loads((ROOT / "app/src/data/phrases-accent.json").read_text()).get(a.accent, {})
        source = [(i, own.get(i, t)) for i, t in source]
    if a.probe:
        source = PROBE_LINES
    todo = [(i, t) for i, t in source if (not a.only or i in a.only) and (a.force or not (out / f"{i}.mp3").exists())]
    settings, lang = (ACCENT_SETTINGS, ACCENTS[a.accent][1]) if a.accent else (SETTINGS, "de")
    print(f"{len(todo)} Aufnahmen, {sum(len(t) for _, t in todo)} Zeichen → {out}")
    failed = 0
    for n, (pid, text) in enumerate(todo, 1):
        said = f"[{ACCENTS[a.accent][0]} accent] {text}" if a.accent else text
        err = speak(said, out / f"{pid}.mp3", key, voice, settings, lang)
        failed += bool(err)
        print(f"[{n}/{len(todo)}] {pid}: {'ok' if not err else 'FEHLER ' + err}", flush=True)
        if err and ("401" in err or "invalid_api_key" in err):
            print("Der Schlüssel wird nicht angenommen – richtig kopiert?", file=sys.stderr)
            return 1
    print("Fertig." if not failed else f"{failed} fehlgeschlagen – nochmal starten, fertige werden übersprungen.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
