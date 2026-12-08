# Rangliste, Gambi mit Akzent, Stärken/Schwächen, freie Analyse – Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stärken/Schwächen je Eröffnung, freies Weiterziehen nach dem Rätsel, Gambi mit Akzent der Eröffnung und eine öffentliche Rangliste nach Serie mit Benutzernamen.

**Architecture:** Inhalte in `guide.json`; freie Analyse als zusätzlicher Zustand im Training; Akzent-Aufnahmen in `public/voice/<akzent>/`, `voice.ts` wählt den Ordner; Rangliste über Supabase-Server-Funktionen (SQL im Repo, mit PGlite lokal getestet), App spricht sie per `fetch` an, Zugangsdaten nur aus Build-Umgebung.

**Tech Stack:** Preact, chess.js, chessground, vitest, Playwright; Python-Aufnahmeskript mit ElevenLabs-CLI; Postgres/Supabase (SQL), PGlite (nur Test, per npx im Scratchpad).

**Spec:** `docs/superpowers/specs/2026-12-08-rangliste-akzente-analyse-design.md`

## Global Constraints

- Texte deutsch, „du“, kurz. Keine neue App-Abhängigkeit.
- Zugangsdaten nur über `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`; fehlen sie, sind Namenswahl und Rangliste unsichtbar und nichts wird gesendet. `.env*` nie einchecken; Schlüssel nie im Chat.
- ElevenLabs-Schlüssel nur aus der Umgebung des Aufnahmeskripts.
- Benutzername: 3–20 Zeichen `[A-Za-z0-9_-]` (inkl. ÄÖÜäöüß), eindeutig ohne Groß/Klein, Wortsperre; Prüfung in App und Server gleich.
- Server nimmt „heute trainiert“ nur für Server-Datum −1 … +1.
- Tests Unit + Ende-zu-Ende (`chromium-phone`, `iphone-webkit`); Hochladen nach Rückfrage.

## Review Focus

1. Ohne Netz oder ohne Zugangsdaten: Training und Start dürfen nie blockieren (Test Task 4).
2. Name schon vergeben / gesperrt: verständliche Meldung, keine Endlosschleife (Test Task 4, SQL-Test).
3. Gefälschte Meldung (alter Tag, fremde Kennung): Server lehnt ab (SQL-Test).
4. Fehlende Akzent-Datei: normale Stimme statt Stille (Test Task 3).
5. Freie Züge nach dem Lösen ändern die Wertung nicht und „Weiter“ geht wie gewohnt (Test Task 2).

---

### Task 1: Stärken und Schwächen

**Files:** Modify `app/src/data/guide.json` (je Eintrag `pros: string[]`, `cons: string[]`, je 2–3), `app/src/ui/components/OpeningGuide.tsx`, `app/src/ui/theme/screens.css`; Test `app/test/guide.test.ts`, `app/test/openings.test.tsx`.

- [ ] Failing tests: jeder der 16 Einträge hat 2–3 `pros` und 2–3 `cons`, je ≤ 110 Zeichen; Eröffnungsfenster Italienisch zeigt Überschriften „Stärken“ und „Schwächen“ mit dem ersten Punkt.
- [ ] Run vitest → FAIL. Inhalte schreiben (schachlich geprüft) und anzeigen. Run → PASS. Commit `feat(app): Stärken und Schwächen je Eröffnung`.

### Task 2: Freie Analyse nach dem Rätsel

**Files:** Modify `app/src/ui/screens/Train.tsx`, `app/src/ui/theme/board.css`; Test `app/test/train.test.tsx`, `app/e2e/app.spec.ts`.

**Interfaces:** Zustand `free: { fen: string; last?: [string, string]; moves: number } | null` in Train; Brett nach dem Lösen (`solved`/`shown`) bespielbar für die Seite am Zug der angezeigten Stellung; Knopf „Zurück zur Lösung“.

- [ ] Failing tests: nach dem Lösen ist das Brett bespielbar; ein Zug ändert die Stellung, `grade` wird nicht erneut aufgerufen, „Zurück zur Lösung“ erscheint und stellt die Kartenstellung wieder her; auch die Gegenseite kann ziehen; „Weiter“ führt zur nächsten Karte; Bewertungsbalken bewertet die freie Stellung. E2E: lösen → freier Zug → Knopf sichtbar.
- [ ] Run → FAIL. Implementieren (freie Stellung hat Vorrang vor Navigation; Navigation beendet die freie Analyse). Run → PASS. Commit `feat(app): nach dem Rätsel frei weiterziehen`.

### Task 3: Gambi mit Akzent

**Files:** Create `app/src/core/accent.ts`; Modify `app/src/core/voice.ts`, `app/src/ui/screens/Train.tsx`, `scripts/record_voice.py` (`--accent`), `app/vite.config.ts` (Akzent-Ordner nicht vorab cachen); Create `app/public/voice/<akzent>/*.mp3`; Test `app/test/voice.test.ts`, `app/test/train.test.tsx`.

**Interfaces:** `type Accent = "it" | "fr" | "gb" | "scotland" | "at" | "nordic" | "in"`; `accentOf(slug: string): Accent | null` (italian*/sicilian* → it, french* → fr, london/queens-gambit-white → gb, scotch → scotland, vienna → at, scandinavian → nordic, kings-indian → in, sonst null); `setVoiceAccent(a: Accent | null)`; Aufnahme `voice/<akzent>/<id>.mp3`, bei Fehler Rückfall auf `voice/<id>.mp3`.

- [ ] Hörtest: je Akzent 3 Sprüche mit Akzent-Anweisung aufnehmen, per Spracherkennung prüfen, anhören (Tobias bekommt die Proben) – Ruling im Protokoll, welcher Weg (Tag oder umgebaute Stimme).
- [ ] Failing tests: `accentOf` für alle 16 Slugs; mit Akzent spielt `say` `voice/it/<id>.mp3`; schlägt das fehl, wird `voice/<id>.mp3` gespielt; Train setzt den Akzent der Karte und beim Beenden zurück; jede Kategorie hat für jeden Akzent alle Aufnahmen (Dateitest).
- [ ] Run → FAIL. Implementieren, alle Akzente aufnehmen (Stichproben mit Spracherkennung). Run → PASS. Commit `feat(app): Gambi spricht mit dem Akzent der Eröffnung`.

### Task 4: Rangliste mit Benutzernamen

**Files:** Create `supabase/leaderboard.sql`, `docs/supabase-einrichten.md`, `app/src/core/leaderboard.ts`, `app/src/ui/components/Leaderboard.tsx`, `app/src/ui/components/NamePicker.tsx`; Modify `Onboarding.tsx`, `Home.tsx`, `Settings.tsx`, `app/src/ui/training.ts`, `app/src/core/backup.ts` (Kennung mitsichern), `.github/workflows/pages.yml` (Secrets als Build-Umgebung), `app/src/vite-env.d.ts`; Test `app/test/leaderboard.test.ts(x)`, `app/test/home.test.tsx`, SQL-Test `scripts/test_leaderboard_sql.mjs` (PGlite via npx, nicht im Projekt).

**Interfaces:**
- SQL-Funktionen (nur diese für `anon` ausführbar, Tabellen gesperrt): `lb_register(p_name text) → json {id, secret}`, `lb_rename(p_id uuid, p_secret text, p_name text) → void`, `lb_remove(p_id uuid, p_secret text) → void`, `lb_check_in(p_id uuid, p_secret text, p_day date) → int` (aktuelle Serie), `lb_top(p_limit int, p_id uuid) → table(rank int, name text, streak int, best int, me bool)` (Top N plus eigene Zeile).
- App: `validName(name: string): string | null` (Fehlermeldung oder null); `leaderboardEnabled(): boolean`; `registerName(name)`, `renameMe(name)`, `removeMe()`, `checkIn(day: string)` (merkt offene Tage, holt sie nach), `flushCheckIns()`, `topList(limit)`; Kennung in Meta `player` = `{ id, secret, name }`.

- [ ] SQL-Test zuerst (PGlite): Anmelden, doppelter Name abgelehnt (auch andere Groß/Klein), gesperrtes Wort abgelehnt, Meldung mit falschem Geheimnis abgelehnt, Tag außerhalb −1…+1 abgelehnt, Serie über drei aufeinanderfolgende Tage = 3, Lücke setzt zurück, Rangfolge (Serie, dann Bestwert), `anon` darf Tabellen nicht lesen. Run → FAIL (Datei fehlt) → SQL schreiben → PASS.
- [ ] Failing app tests: `validName`; ohne Zugangsdaten keine Anfrage und keine Namenswahl; Anmeldung speichert Kennung; vergebener Name zeigt „Der Name ist schon vergeben.“; `checkIn` offline merkt den Tag, `flushCheckIns` sendet ihn später; Home zeigt Top 5 und eigenen Platz; Einstellungen: Name ändern, aus Rangliste löschen. Run → FAIL → implementieren → PASS (Server per `setFetcher`-artiger Nachbildung).
- [ ] Anleitung `docs/supabase-einrichten.md` (Konto, Projekt, SQL einfügen, zwei GitHub-Secrets, lokale `.env.local`). Workflow liest Secrets. Commit `feat: öffentliche Rangliste nach Serie`.
- [ ] Sobald Tobias das Projekt angelegt hat: Ende-zu-Ende gegen das echte Projekt (anmelden, melden, Liste), dann Testeintrag löschen.
