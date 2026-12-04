"""Lichess Opening Explorer mit SQLite-Cache und Ratenbegrenzung."""
from __future__ import annotations

import json
import os
import sqlite3
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

import chess

BASE_URL = "https://explorer.lichess.org"
BUCKETS = [0, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500]
NET_RETRY_WAITS = [5, 15, 45]   # Sekunden zwischen Wiederholungen bei Verbindungsabbrüchen
NET_HELP = ("Keine Verbindung zu Lichess (explorer.lichess.org). Prüfe die Internetverbindung; "
            "in Firmen-/Uni-WLAN oder mit VPN wird die Adresse manchmal blockiert. "
            "Bisherige Abfragen sind gespeichert – einfach später erneut starten.")
TOKEN_HELP = ("Kein Lichess-Token. Lege im Projektordner eine Datei .env mit der Zeile "
              "LICHESS_TOKEN=... an (siehe README).")


@dataclass(frozen=True)
class MoveStat:
    uci: str
    games: int
    share: float


def ratings_for_range(lo: int, hi: int) -> list[int]:
    out = []
    for i, b in enumerate(BUCKETS):
        top = BUCKETS[i + 1] - 1 if i + 1 < len(BUCKETS) else 10_000
        if b <= hi and top >= lo:
            out.append(b)
    return out


def load_token(env_path: Path = Path(".env")) -> str | None:
    if os.environ.get("LICHESS_TOKEN"):
        return os.environ["LICHESS_TOKEN"].strip()
    p = Path(env_path)
    if not p.is_file():
        return None
    for line in p.read_text().splitlines():
        line = line.strip()
        if line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        if k.strip() == "LICHESS_TOKEN":
            return v.strip().strip('"').strip("'") or None
    return None


class Explorer:
    def __init__(self, db_path: Path, token: str | None, session=None, min_interval: float = 1.0):
        self.token = token
        self.min_interval = min_interval
        self._last = 0.0
        if session is None:
            import requests
            session = requests.Session()
        self.session = session
        self.db = sqlite3.connect(str(db_path))
        self.db.execute("CREATE TABLE IF NOT EXISTS explorer (key TEXT PRIMARY KEY, body TEXT)")

    def _fetch(self, source: str, params: dict) -> dict:
        if not self.token:
            raise RuntimeError(TOKEN_HELP)
        headers = {"Authorization": f"Bearer {self.token}"}
        for attempt in range(2):
            wait = self.min_interval - (time.monotonic() - self._last)
            if wait > 0:
                time.sleep(wait)
            resp = self._get_with_retry(f"{BASE_URL}/{source}", params, headers)
            self._last = time.monotonic()
            if resp.status_code == 429 and attempt == 0:
                print("Lichess bremst (429) – warte 60 s …")
                time.sleep(60)
                continue
            if resp.status_code == 401:
                raise RuntimeError("Lichess lehnt den Token ab (401). Token prüfen. " + TOKEN_HELP)
            resp.raise_for_status()
            return resp.json()
        raise RuntimeError("Lichess antwortet weiter mit 429 – später erneut versuchen.")

    def _get_with_retry(self, url: str, params: dict, headers: dict):
        import requests
        for wait in NET_RETRY_WAITS + [None]:
            try:
                return self.session.get(url, params=params, headers=headers, timeout=30)
            except (requests.exceptions.ConnectionError, requests.exceptions.Timeout):
                if wait is None:
                    raise RuntimeError(NET_HELP) from None
                print(f"Verbindung zu Lichess abgebrochen – neuer Versuch in {wait} s …", flush=True)
                time.sleep(wait)

    def moves(self, fen: str, source: Literal["lichess", "masters"], ratings: list[int] | None = None,
              speeds: list[str] = ("blitz", "rapid", "classical")) -> list[MoveStat]:
        params = {"fen": chess.Board(fen).fen(), "moves": 20, "topGames": 0}
        if source == "lichess":
            params.update(variant="standard", speeds=",".join(speeds), recentGames=0)
            if ratings:
                params["ratings"] = ",".join(map(str, ratings))
        key = source + "?" + json.dumps(params, sort_keys=True)
        row = self.db.execute("SELECT body FROM explorer WHERE key=?", (key,)).fetchone()
        if row:
            data = json.loads(row[0])
        else:
            data = self._fetch(source, params)
            self.db.execute("INSERT OR REPLACE INTO explorer VALUES (?, ?)", (key, json.dumps(data)))
            self.db.commit()
        stats = [(m["uci"], m["white"] + m["draws"] + m["black"]) for m in data.get("moves", [])]
        total = sum(g for _, g in stats)
        if total == 0:
            return []
        return [MoveStat(u, g, g / total) for u, g in sorted(stats, key=lambda x: -x[1])]
