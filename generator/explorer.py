"""Lichess Opening Explorer mit SQLite-Cache, 1 Anfrage/s, 429-Pause und Wiederholungen."""
from __future__ import annotations

import json
import os
import sqlite3
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Literal

import chess
import requests

from . import config

BASE_URL = "https://explorer.lichess.org"
NET_RETRY_WAITS = [5, 15, 45]
NET_HELP = ("Keine Verbindung zu Lichess (explorer.lichess.org). Internetverbindung prüfen; "
            "bisherige Abfragen sind gespeichert – später einfach erneut starten.")
TOKEN_HELP = "Kein Lichess-Token: LICHESS_TOKEN in .env oder als Umgebungsvariable setzen."


@dataclass(frozen=True)
class MoveStat:
    uci: str
    white: int
    draws: int
    black: int
    share: float

    @property
    def total(self) -> int:
        return self.white + self.draws + self.black


def load_token(env_path: Path | str = ".env") -> str | None:
    if os.environ.get("LICHESS_TOKEN"):
        return os.environ["LICHESS_TOKEN"].strip()
    p = Path(env_path)
    if not p.is_file():
        return None
    for line in p.read_text().splitlines():
        k, _, v = line.partition("=")
        if k.strip() == "LICHESS_TOKEN":
            return v.strip().strip("'\"") or None
    return None


class Explorer:
    def __init__(self, token: str | None, cache_path: Path | str, sleep: Callable[[float], None] = time.sleep,
                 clock: Callable[[], float] = time.monotonic, get: Callable | None = None, min_interval: float = 1.0):
        self.token = token
        self.sleep, self.clock = sleep, clock
        self.get = get or requests.Session().get
        self.min_interval = min_interval
        self._last: float | None = None
        self.db = sqlite3.connect(str(cache_path))
        self.db.execute("CREATE TABLE IF NOT EXISTS explorer (key TEXT PRIMARY KEY, body TEXT)")

    def _request(self, url: str, params: dict) -> dict:
        if not self.token:
            raise RuntimeError(TOKEN_HELP)
        headers = {"Authorization": f"Bearer {self.token}"}
        for attempt in range(2):
            if self._last is not None:
                wait = self.min_interval - (self.clock() - self._last)
                if wait > 0:
                    self.sleep(wait)
            resp = self._get_with_retry(url, params, headers)
            self._last = self.clock()
            if resp.status_code == 429 and attempt == 0:
                print("Lichess bremst (429) – warte 60 s …", flush=True)
                self.sleep(60)
                continue
            if resp.status_code == 401:
                raise RuntimeError("Lichess lehnt den Token ab (401). " + TOKEN_HELP)
            resp.raise_for_status()
            return resp.json()
        raise RuntimeError("Lichess antwortet weiter mit 429 – später erneut versuchen.")

    def _get_with_retry(self, url: str, params: dict, headers: dict):
        for wait in NET_RETRY_WAITS + [None]:
            try:
                return self.get(url, params=params, headers=headers, timeout=30)
            except (requests.exceptions.ConnectionError, requests.exceptions.Timeout):
                if wait is None:
                    raise RuntimeError(NET_HELP) from None
                print(f"Verbindung zu Lichess abgebrochen – neuer Versuch in {wait} s …", flush=True)
                self.sleep(wait)
        raise AssertionError("unreachable")

    def moves(self, fen: str, db: Literal["lichess", "masters"], ratings: list[int] | None = None) -> list[MoveStat]:
        # Gleicher Cache-Schlüssel wie der alte Generator, damit dessen Zwischenspeicher weiter nutzbar ist.
        params: dict = {"fen": chess.Board(fen).fen(), "moves": 20, "topGames": 0}
        if db == "lichess":
            params.update(variant="standard", speeds=",".join(config.SPEEDS), recentGames=0)
            if ratings:
                params["ratings"] = ",".join(map(str, ratings))
        key = db + "?" + json.dumps(params, sort_keys=True)
        row = self.db.execute("SELECT body FROM explorer WHERE key=?", (key,)).fetchone()
        if row:
            data = json.loads(row[0])
        else:
            data = self._request(f"{BASE_URL}/{db}", params)
            self.db.execute("INSERT OR REPLACE INTO explorer VALUES (?, ?)", (key, json.dumps(data)))
            self.db.commit()
        board = chess.Board(fen)
        raw = []
        for m in data.get("moves", []):
            try:   # Lichess schreibt Rochaden als „König schlägt Turm“ (e1h1) – auf Standard-UCI (e1g1) bringen.
                raw.append((board.parse_uci(m["uci"]).uci(), m["white"], m["draws"], m["black"]))
            except ValueError:
                continue
        total = sum(w + d + b for _, w, d, b in raw)
        if total == 0:
            return []
        out = [MoveStat(u, w, d, b, (w + d + b) / total) for u, w, d, b in raw]
        return sorted(out, key=lambda m: -m.total)
