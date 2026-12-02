# Schach-Muster-Trainer

Trainiert typische Muster einer Eröffnung wie Karteikarten: Fallen bestrafen, Fallen vermeiden,
Schlüsselzüge und taktische Motive – jeweils in vielen Varianten, bis du sie automatisch erkennst.

- **App** (`app/`): läuft im Browser, auch offline, vom iPhone-Homescreen.
- **Generator** (`generator/`): läuft auf dem Mac, erzeugt mit Stockfish und Lichess-Daten die Karten.

## 1. Einmalig auf dem Mac einrichten

Im Terminal im Projektordner:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

**Stockfish** (kein Homebrew nötig):

1. Auf <https://stockfishchess.org/download/> die macOS-Version laden und warten, bis Safari **fertig** ist
   (Dateien mit „.download“ im Namen sind unvollständig).
2. Archiv entpacken, die Programmdatei nach `bin/stockfish` im Projektordner kopieren.
3. `chmod +x bin/stockfish`
4. Einmal `bin/stockfish` starten. Blockiert macOS das Programm: Systemeinstellungen →
   Datenschutz & Sicherheit → „Dennoch öffnen“. Mit `quit` beenden.

**Lichess-Token** (kostenlos, ohne Berechtigungen):

1. <https://lichess.org/account/oauth/token> → neuen Token anlegen, keine Häkchen setzen.
2. `cp .env.example .env` und den Token hinter `LICHESS_TOKEN=` eintragen.
3. Den Token nie weitergeben – `.env` wird nicht ins Repository übernommen.

Prüfen: `python -m pytest` → alles grün (inklusive Stockfish-Test).

## 2. Karten erzeugen

```bash
source .venv/bin/activate
python -m generator generate --eroeffnung "Italian Game" --farbe weiss --rating 1400-1800
```

- `--eroeffnung`: Name aus der Lichess-Liste (Teilnamen gehen, bei Mehrdeutigkeit kommen Vorschläge).
- `--varianten 20`: Varianten pro Falle. `--falle-vermeiden`: zusätzlich „Falle vermeiden“-Karten.
- Der erste Lauf dauert (Lichess-Abfragen max. 1/s, Stockfish Tiefe 20). Abbrechen mit Strg+C ist
  ok – ein neuer Lauf nutzt den Zwischenspeicher.
- Ergebnis: `Italian_Game_weiss.cards.json`.
- Dauer: rechne beim ersten Lauf mit 30–90 Minuten (Lichess-Abfragen + Stockfish). Varianten
  rechnet Stockfish mit Tiefe 14, die Grundkarten mit Tiefe 20. Schneller testen: `--tiefe 12 --varianten 5`.

Eigene Schlüsselzüge: `keymoves.override.json` anlegen, `{ "<EPD der Stellung>": "<Zug in UCI>" }`.

Motiv-Pakete mit der vollständigen Puzzle-Datenbank neu bauen (optional, ~300 MB Download von
<https://database.lichess.org/#puzzles>):

```bash
python -m generator motiv-packs --puzzles lichess_db_puzzle.csv.zst
```

## 3. Aufs iPhone

1. App öffnen: `https://75wmfzcvmm-art.github.io/schach-trainer/` in Safari → Teilen → „Zum Home-Bildschirm“.
2. Die `.cards.json` per AirDrop aufs iPhone schicken (landet in „Dateien“).
3. In der App: **Daten → Aufgabendatei importieren**. Der Lernstand bleibt bei jedem neuen Import erhalten.
4. Ab und zu **Daten → Sicherung exportieren** – Safari kann Daten von Web-Apps löschen.

## 4. Veröffentlichen (einmalig)

Repository `schach-trainer` auf GitHub anlegen (öffentlich, im Gratis-Tarif nötig für Pages),
Code hochladen, unter Settings → Pages als Quelle „GitHub Actions“ wählen. Jeder Push auf `main`
baut die App neu.

## Daten und Lizenzen

- Eröffnungsliste: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), CC0.
- Motiv-Aufgaben: [Lichess-Puzzle-Datenbank](https://database.lichess.org/#puzzles), CC0.
- Projekt: GPL-3.0 (wegen chessground und python-chess).
