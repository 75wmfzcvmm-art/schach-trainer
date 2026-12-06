"""Gambis Sprüche mit ElevenLabs aufnehmen (lokal, nie in der App).

Aufruf (Schlüssel nur aus der Umgebung, nie ins Repo):
    ELEVENLABS_API_KEY=… python scripts/record_voice.py [--force] [--only ID …]

Liest app/src/data/phrases.json (und, falls vorhanden, app/src/data/guide.json)
und schreibt app/public/voice/<id>.mp3. Vorhandene Dateien werden übersprungen.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app" / "public" / "voice"
VOICE_ID = "n1qe5aN7KIFgMqXEfjkN"   # „Schach-Kommentator“ (Intro-Stimme)
PARAMS = {"voice_settings": {"stability": 0.4, "similarity_boost": 0.8}, "language_code": "de"}


def lines() -> list[tuple[str, str]]:
    out = [(p["id"], p["text"]) for p in json.loads((ROOT / "app/src/data/phrases.json").read_text())]
    guide = ROOT / "app/src/data/guide.json"
    if guide.exists():
        for slug, g in json.loads(guide.read_text()).items():
            out.append((f"guide-{slug}-0", g["intro"]))
            out += [(f"guide-{slug}-{i + 1}", m["say"]) for i, m in enumerate(g["moves"])]
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only", nargs="*")
    a = ap.parse_args()
    if not os.environ.get("ELEVENLABS_API_KEY"):
        print("ELEVENLABS_API_KEY fehlt (nur über die Umgebung setzen).", file=sys.stderr)
        return 2
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [(i, t) for i, t in lines() if (not a.only or i in a.only) and (a.force or not (OUT / f"{i}.mp3").exists())]
    for n, (pid, text) in enumerate(todo, 1):
        r = subprocess.run(["npx", "-y", "@elevenlabs/cli@latest", "text-to-speech", "convert", "--voice-id", VOICE_ID,
                            "--text", text, "--model-id", "eleven_v4", "--output-format", "mp3_44100_64",
                            "--params", json.dumps(PARAMS, ensure_ascii=False), "--output", str(OUT / f"{pid}.mp3")],
                           capture_output=True, text=True)
        print(f"[{n}/{len(todo)}] {pid}: {'ok' if r.returncode == 0 else 'FEHLER ' + r.stderr[-200:]}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
