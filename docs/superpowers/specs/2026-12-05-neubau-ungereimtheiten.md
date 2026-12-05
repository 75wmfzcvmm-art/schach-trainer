# Neubau – Ungereimtheiten vor der Umsetzung

Stand: 5.12.2026 · Status: geklärt am 5.12. – Tobias hat alle Vorschläge angenommen („Alle wie empfohlen“).
Quelle: Übergabe-Dokument vom 5.12., Design-Dokumente, Code auf `origin/main` (4d5d47f).

Legende: **entschieden** = Tobias hat entschieden · **Vorschlag** = wartet auf Bestätigung · **offen** = Tobias muss entscheiden

## A. Grundsätze

| # | Thema | Stand |
|---|---|---|
| A1 | Server/Konten ↔ „kein Server“ | **entschieden:** kein eigener Server, keine Konten. Generator läuft zentral, Ergebnis sind fertige Kartenpakete als Dateien auf GitHub Pages; die App lädt sie beim Auswählen der Eröffnung (wie heute die Motiv-Pakete). **entschieden:** Generator läuft per GitHub Actions (Start per Klick, Mac kann aus sein; Lichess-Token als GitHub-Secret). |
| A2 | Für wen | **entschieden:** für alle, auch Bruder und Mutter → kein Terminal, kein Import per AirDrop, verständliche Texte. |
| A3 | Native App ↔ PWA | **entschieden:** PWA (Link genügt, kein App Store, kein Apple-Entwicklerkonto, läuft auch auf Android/PC). |
| A4 | Lernstand nur auf dem Gerät | **entschieden:** jedes Gerät hat seinen eigenen Lernstand; die App bietet regelmäßig eine Sicherungsdatei an. Kein Abgleich zwischen Geräten. |
| A5 | Welche Eröffnungen gibt es fertig | **entschieden:** fester Katalog (6 Repertoire-Eröffnungen + häufige weitere), erweiterbar auf Wunsch. |

## B. Kernidee ↔ Umsetzung

| # | Thema | Stand |
|---|---|---|
| B1 | Aufbau einer Karte | **entschieden:** Computer spielt die Partie ab Zug 1 bis zu einer Stelle vor, dann führt der Spieler eine Kombination aus mehreren Zügen aus; Stelle irgendwo in der Eröffnung. **entschieden:** 2–6 eigene Züge für alle Karten (Schlüsselzug wird entlang der Meisterlinie verlängert); Linie bleibt Ausnahme (ganze Eröffnung ab Zug 1 bis Zug 10); Motive nur aus Puzzles, die früh in der Partie beginnen, mit Zugfolge aus der Lichess-Partie. |
| B2 | Linien | **entschieden:** verschiedene Karten je Gegnerantwort – so ist es schon gebaut. |
| B3 | Eigener Zug ohne Meisterpartien | **entschieden:** Rückfall auf Lichess-Partien starker Spieler (2000+), nicht auf 1200–1400; nur wenn Stockfish den Zug für gut hält, sonst Stockfish-Bestzug. Gegnerzüge weiter aus 1200–1400. |
| B4 | Meisterzug überschreiben | **entschieden:** Funktion entfällt (Backlog). |
| B5 | Varianten | **entschieden:** Heute sind Varianten künstlich veränderte Stellungen (Bauer dazu/weg/verschoben). Sie lassen sich nicht ab Zug 1 vorspielen (widerspricht B1; heute zeigt die App den Weg zur Originalstellung). **entschieden:** ersetzen durch echte ähnliche Stellungen aus dem Eröffnungsbaum, in denen dasselbe Muster geht bzw. nicht geht; 5 pro Muster. |

## C. Einstellungen

| # | Thema | Stand |
|---|---|---|
| C1 | Rating | **entschieden:** Lichess-Rating 1200–1400, kein eigenes Rating. **entschieden:** fest für alle (Generator: Gegnerzüge aus Partien 1200–1399; Motive: Puzzles 1200–1400), nicht einstellbar. |
| C2 | Farbe | **entschieden:** Einstellung entfällt, jede Karte bringt ihre Farbe mit. |
| C3 | Internes Rating | **entschieden:** entfällt. |

## D. chess.com-Teil

| # | Thema | Stand |
|---|---|---|
| D1 | Zugbewertung | **entschieden:** wie chess.com (veröffentlichte Grenzen 0,02/0,05/0,10/0,20 = heutiger Code); Skill-Text „10/20/30“ war falsch. |
| D2 | Kartentyp-Name | **entschieden:** `my_mistake` / `chesscom`. |
| D3 | Laden der Partien | **entschieden:** Partien mit eigener Startstellung aussortieren, nur neue Monate nachladen, ein fehlerhafter Monat bricht nicht alles ab. |
| D4 | „Brillant“ | **entschieden:** heutige Regel (Material nach Antwort + eigenem Folgezug), damit normaler Abtausch nicht als Opfer zählt. |
| D5 | „Wiederholt“ | **entschieden:** gleiche Stellung behalten (passt zum Eröffnungsfokus); Standard 100 statt 30 Partien. |

## E. Betrieb

| # | Thema | Stand |
|---|---|---|
| E1 | Startfehler | **entschieden:** App zeigt nie eine leere Seite: bei Fehler Meldung + „Sicherung herunterladen“ + „App reparieren“. **entschieden (Claudes Vorschlag):** Lernstand retten – zuerst Notfall-Version der alten App mit Sicherungs-Export, dann Import in den Neubau. |
| E2 | Laufzeit Generator | **entschieden:** darf dauern → Tiefe 20 bleibt. |
| E3 | Service Worker | **entschieden:** ersetzen (Version aus dem Build, „Update verfügbar“-Hinweis). |
| E4 | Lokales Repo | **erledigt:** `git pull` am 5.12. |

## F. Spielgefühl

| # | Thema | Stand |
|---|---|---|
| F1 | Serie, gemeisterte Muster pro Eröffnung | **entschieden:** bauen. |
| F2 | Leichtere Karte nach zwei Fehlern | **entschieden:** nicht bauen. |

## G. Kleinere bekannte Punkte (Backlog)

„Großartig“ bei erzwungenem Zurückschlagen · „Nochmal versuchen“ nur mit Bestzug, Zeitgeber setzt Brett zurück ·
„Matt in N“ ohne Seite, auch nach Matt · englische Meldung bei Nicht-JSON · kaputte PGNs dauerhaft als leere Analyse ·
Bestzug unter 100 % Genauigkeit · Fehler-Anzahl größer als Partienzahl.
**entschieden:** alle beheben, jeweils mit Regressionstest.
