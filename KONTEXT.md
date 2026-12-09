# KONTEXT – Schach-Muster-Trainer

> Gemeinsames Gedächtnis für alle, die an diesem Repository arbeiten: Tobias, Claude (Cloud), Claudes Subagents, Codex und später der lokale Agent auf Tobias' zweitem Rechner.
> **Vor jeder Arbeit lesen. Nach jeder abgeschlossenen Aufgabe den Abschnitt „Was zu tun ist“ aktualisieren.**
> Stand: 9.12.2026

---

## 1. Worum es geht

Eine Lern-App (PWA) für Schach-Eröffnungsmuster. Der Computer spielt eine echte Partie bis zur entscheidenden Stelle vor, der Spieler findet die Zugfolge (2–6 eigene Züge). Gelöste Karten kommen per Wiederholungsplan (FSRS) zurück. Dazu: Analyse eigener chess.com-Partien, Karten aus wiederholten Fehlern, Gambi als sprechender Coach, öffentliche Rangliste.

Zielgruppe: Tobias, aber auch Familie (Bruder, Mutter) → **kein Terminal, kein Import per Hand, kurze deutsche Texte mit „du“.**

- App: <https://75wmfzcvmm-art.github.io/schach-trainer/>
- Kurzüberblick und Befehle: `README.md`
- Grundsatzentscheidungen: `docs/superpowers/specs/2026-12-05-neubau-ungereimtheiten.md` (alle „entschieden“)
- Design: `docs/superpowers/specs/` · Pläne: `docs/superpowers/plans/` · Aufgabenliste Neubau: `tasks/todo.md`

## 2. Aufbau in einem Satz je Teil

| Teil | Ort | Technik | Läuft wo |
|---|---|---|---|
| Kartenrechner (Generator) | `generator/`, Tests `tests/gen/` | Python 3.12+, python-chess, Stockfish, Lichess-Explorer + Puzzle-DB | GitHub Actions (`generate.yml`) oder lokal |
| Vertrag Generator ↔ App | `schema/pack.schema.json`, `catalog.json` | JSON-Pakete Format v4, Prüfung `python -m generator check` | – |
| Kartenpakete | `app/public/packs/*.json` + `index.json` | statische Dateien | GitHub Pages |
| App | `app/` | Vite, TypeScript, Preact, chessground, chess.js, ts-fsrs, IndexedDB, Stockfish-WASM | Browser / iPhone |
| Rangliste | `supabase/leaderboard.sql`, Anleitung `docs/supabase-einrichten.md` | Supabase (Postgres) | Supabase |
| Stimme | `scripts/record_voice.py` → `app/public/voice/` | ElevenLabs (Schlüssel nur lokal in der Umgebung) | lokal |

Auslieferung: Jeder Push auf `main` testet, baut und veröffentlicht (`pages.yml`).

## 3. Feste Regeln (für Mensch und Agent gleich)

1. **Schachliche Korrektheit schlägt alles.** Jede Karte erfüllt die Invarianten (legale Züge, eindeutige Lösung oder Alternativen in `playable`, beste Gegnerantwort). Ein Paket mit Verstoß wird nicht veröffentlicht.
2. **Testgetrieben:** erst roter Test, dann Code. Jeder gefundene Bug bekommt einen Regressionstest.
3. **Vertrag nie still ändern:** Paketformat ändern = Formatversion hochzählen + Schema + Prüfung in Generator **und** App + Tests auf beiden Seiten.
4. **Geheimnisse nie ins Repo, nie in den Chat:** `LICHESS_TOKEN`, `ELEVENLABS_API_KEY`, Supabase-Schlüssel nur in `.env` / `.env.local` (ignoriert) oder als GitHub-Secret.
5. **Kein eigener Server, keine Konten** (Ausnahme: Rangliste über Supabase, optional – ohne Zugangsdaten läuft die App unverändert).
6. **Nach `main` nur mit Tobias' OK.** Agents arbeiten auf eigenen Branches (siehe §5).
7. Texte deutsch, kurz, „du“. Commit-Nachrichten deutsch mit Präfix (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `Karten:`).
8. Service Worker oder Paketformat geändert → Cache-Version hochzählen, sonst sieht das iPhone die alte App.

### Prüfbefehle vor „fertig“

```bash
python -m pytest -q
for f in app/public/packs/*.json; do [ "$(basename "$f")" = index.json ] || python -m generator check "$f"; done
cd app && npx tsc --noEmit -p . && npx vitest run && npm run build
npx playwright test            # bei UI-Änderungen; Screenshot ansehen
```

Nicht „fertig“ melden, ohne diese Ausgaben gesehen zu haben.

## 4. Was zu tun ist

Status: `[ ]` offen · `[~]` in Arbeit (mit Name) · `[x]` erledigt. Wer eine Aufgabe nimmt, trägt sich ein, **bevor** er anfängt.

### A. Abschluss Neubau (aus `tasks/todo.md`)
- [ ] **Lernstand-Übernahme auf Tobias' iPhone prüfen** – *Tobias* (nur am echten Gerät möglich)
- [ ] **Unabhängiger Review (Checkpoint D)** – *Codex* (§5.3), Funde als Liste in `docs/reviews/`, Behebung durch *Claude*
- [ ] Rangliste Ende-zu-Ende gegen das echte Supabase-Projekt (anmelden, melden, Liste, Testeintrag löschen) – *Claude*, nachdem Tobias bestätigt, dass die Secrets gesetzt sind

### B. Fehlende Kartenpakete (7 von 16 im Katalog)
Vorhanden: Italienisch (W), Alapin (W), Französisch Vorstoß (W), Caro-Kann Vorstoß (W), London (W), Damengambit (W), Caro-Kann (S), Slawisch (S), Königsindisch (S).

- [ ] Schottisch (W) – `scotch-game-white`
- [ ] Wiener Partie (W) – `vienna-game-white`
- [ ] Sizilianisch (S) – `sicilian-defense-black`
- [ ] Französisch (S) – `french-defense-black`
- [ ] Skandinavisch (S) – `scandinavian-defense-black`
- [ ] Italienisch (S) – `italian-game-black`
- [ ] Damengambit abgelehnt (S) – `queens-gambit-declined-black`

Je Paket: erzeugen → `generator check` ohne Verstoß → Zug-Erklärungen (`generator notes`) → schachliche Stichprobe von ≥ 10 Karten → fehlende Stimmen für Erklärungen aufnehmen → Commit `Karten: …`.
Erzeugen: *GitHub Actions* oder *lokaler Agent* (§5.4). Stichprobe und Erklärungen: *Claude* (Subagent „Schach-Prüfer“).

### C. Laufende Pflege
- [ ] `tasks/todo.md` und diese Datei aktuell halten – *Claude*
- [ ] Neue Wünsche von Tobias: erst Entwurf in `docs/superpowers/specs/`, dann Plan in `docs/superpowers/plans/`, dann umsetzen

## 5. Rollen

```
                 Tobias (entscheidet, nimmt ab, gibt Secrets und Merge frei)
                        │
                 Claude (Cloud) – Hauptentwickler und Koordinator
           ┌────────────┼──────────────────────┐
   Claudes Subagents   Codex                 lokaler Agent (später)
   (Teilaufgaben,      (Zweitmeinung,        (Rechenzeit, echte Geräte,
    Prüfung)            Review, Einzel-       lange Läufe, lokale Schlüssel)
                        aufgaben)
```

### 5.1 Tobias – Produktverantwortlicher
- Entscheidet, **was** gebaut wird und ob es gut genug ist (Abnahme per Screenshot / am iPhone).
- Einziger, der Secrets setzt (GitHub, Supabase, ElevenLabs, Lichess) und `main` freigibt.
- Testet auf echten Geräten (iPhone/Safari, Familie).
- Beantwortet offene Fragen, die Agents in §4 oder in `docs/superpowers/specs/*-ungereimtheiten.md` als **offen** markieren.

### 5.2 Claude (Claude Code in der Cloud) – Hauptentwickler und Koordinator
- Hält den Gesamtüberblick: liest vor jeder Arbeit Repo-Stand, diese Datei und den aktuellen Plan.
- Schreibt Entwürfe und Umsetzungspläne, zerlegt sie in Aufgaben mit klaren Schnittstellen und Tests.
- Setzt um (testgetrieben), integriert Ergebnisse von Subagents, Codex und lokalem Agent, löst Konflikte.
- Behebt Review-Funde (prüft sie aber erst – nicht jeder Fund ist richtig).
- Pflegt `KONTEXT.md`, `tasks/todo.md`, README.
- Arbeitet auf `claude/<thema>`-Branches, committet und pusht dorthin; PR oder Merge nach `main` nur auf Tobias' Wunsch.
- **Kann nicht:** echte iPhone-Tests, lange Stockfish-Läufe über Stunden zuverlässig (Sitzung endet), lokale Schlüssel nutzen.

### 5.3 Claudes Subagents – Spezialisten für Teilaufgaben
Werden von Claude gestartet, arbeiten mit frischem Kontext und berichten nur an Claude zurück. **Kein eigener Push, keine Entscheidungen über den Plan hinaus.**

| Subagent | Aufgabe |
|---|---|
| Umsetzer (je Plan-Task) | eine Aufgabe aus dem Plan: roter Test → Code → grüner Test |
| Schach-Prüfer | Stichprobe von Karten und Zug-Erklärungen auf schachliche Richtigkeit |
| Code-Reviewer | Diff gegen Plan und Regeln (§3) prüfen, bevor Claude „fertig“ meldet |
| Explore | breite Suche im Code, liefert nur Ergebnis |

Jeder Auftrag nennt: Ziel, betroffene Dateien, Schnittstellen, Prüfbefehl, Abbruchbedingung.

### 5.4 Codex – unabhängige Zweitmeinung und Einzelaufgaben
Liest `AGENTS.md` → von dort hierher.
- **Hauptrolle: unabhängiger Reviewer.** Ein anderes Modell findet andere Fehler. Prüft abgeschlossene Pläne/Branches (zuerst Checkpoint D: der ganze Neubau). Ergebnis als Datei `docs/reviews/JJJJ-MM-TT-<thema>.md` mit Funden: Datei:Zeile, Fehlerbild, Schwere (kritisch / wichtig / Kleinigkeit), Vorschlag. Code ändert Codex beim Review nicht.
- **Nebenrolle: klar abgegrenzte Einzelaufgaben**, die Claude oder Tobias in §4 mit „Codex“ markieren (z. B. ein Testfall, ein isoliertes Modul, ein Refactoring ohne Verhaltensänderung).
- Arbeitet auf `codex/<thema>`-Branches. Fasst keine Dateien an, die in §4 gerade als `[~]` von jemand anderem markiert sind.
- Ändert nie Paketformat, Schema, `generator/config.py`-Schwellen oder Workflows ohne Plan.

### 5.5 Lokaler Agent auf Tobias' zweitem Rechner (später)
Für alles, was einen echten Rechner braucht, der lange läuft und Tobias' lokale Schlüssel hat.
- **Kartenpakete erzeugen** mit Stockfish in voller Tiefe, ohne das 6-Stunden-Limit von GitHub Actions; Cache und venv in `*.nosync`-Ordnern (iCloud).
- **Stimmen aufnehmen** (`scripts/record_voice.py`, `ELEVENLABS_API_KEY` nur in dessen Umgebung).
- Optional: Safari/WebKit-Tests, nächtliche Gesamtprüfung (alle Prüfbefehle aus §3), Ergebnis als Kurzbericht.
- Arbeitet auf `local/<thema>`-Branches; committet nur erzeugte Pakete, Stimmen und Berichte – **keine Änderungen an App- oder Generator-Code** (das bleibt bei Claude bzw. per Auftrag bei Codex).
- Jedes Paket muss vor dem Commit `python -m generator check` bestehen.
- Einrichtung (wenn es so weit ist): Repository klonen, `python3 -m venv .venv.nosync`, `pip install -r requirements.txt`, Stockfish nach `bin/stockfish`, `.env` mit `LICHESS_TOKEN`, Puzzle-DB nach `.cache/`. Danach hier in §4 eintragen, welche Aufgaben er übernimmt.

## 6. Zusammenarbeit ohne Durcheinander

| Regel | Warum |
|---|---|
| Branches: `claude/…`, `codex/…`, `local/…`; `main` nur nach Tobias' OK | niemand überschreibt den anderen |
| Aufgabe in §4 als `[~] (Name)` markieren, bevor man anfängt | keine doppelte Arbeit |
| Kleine Commits, eine Sache pro Commit | Reviews und Rückbau bleiben einfach |
| Generator-Code und Pakete in getrennten Commits | Pakete lassen sich neu erzeugen, Code nicht |
| Übergabe immer schriftlich im Repo (Plan, Review-Datei, diese Datei) – nicht nur im Chat | jeder Agent startet ohne Gedächtnis |
| Annahmen über externe Dienste (Lichess, chess.com, Supabase) erst mit echtem Aufruf prüfen und Ergebnis notieren | hat schon Zeit gekostet |
| Bei Unklarheit: in §4 als **offen** markieren und Tobias fragen, statt zu raten | Entscheidungen gehören Tobias |

## 7. Bekannte Stolpersteine

- Varianten mit voller Stockfish-Tiefe → Lauf dauert Stunden. Tiefe je Aufruf ist getestet; nicht aufweichen.
- Mehrdeutige Lösung → Spieler „falsch“ trotz gutem Zug. Lösung: Eindeutigkeitsschwelle + `playable`.
- Push mit `GITHUB_TOKEN` startet keinen weiteren Workflow → `generate.yml` stößt `pages.yml` ausdrücklich an.
- iCloud lagert große Ordner aus → Cache/venv auf dem Mac in `*.nosync`.
- GitHub Pages setzt keine COOP/COEP-Header → Stockfish im Browser als Single-Thread-Build.
