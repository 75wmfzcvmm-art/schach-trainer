# Zugzy
Lern-App für Schach-Eröffnungen. Antworten an Tobias: Deutsch, kurz, einfach.
Nur im betroffenen Bereich arbeiten, dessen `CLAUDE.md` lesen und im selben Commit nachführen:
`app/`, `app/src/core/`, `app/src/ui/`, `generator/`, `supabase/`, `docs/`. Skills dazu: `.claude/skills/zugzy-*` (nur lokal).
Website: `~/Projekte/zugzy-website` (eigenes Repo), Übersicht in `docs/karte-website.md`.

## Befehle
- App (in `app/`): `export PATH=~/.local/node/bin:$PATH`
  - `npx tsc --noEmit -p . && npx vitest run`
  - `npx vite build && npx playwright test` (testet `dist/`, vorher immer bauen)
- iPhone (in `app/`): `/usr/local/bin/node scripts/ios-build.mjs`, danach `docs/app-store-hochladen.md`
- Karten: `source .venv/bin/activate && python -m pytest -q`, dann `python -m generator check <pack.json>`
- SQL: `scripts/test_leaderboard_sql.mjs`, siehe `supabase/CLAUDE.md`

## Feste Regeln
- **Nie** ändern, sonst ist der Lernstand weg: Adresse und Domain der App, Bundle-ID `app.zugzy`,
  `capacitor://localhost`. Kein Repo `75wmfzcvmm-art.github.io` anlegen.
- Commit nur auf Tobias' Wunsch, nur eigene Dateien, nie `docs/video/`.
- Push nur durch Tobias in GitHub Desktop. Jeder Push auf `main` veröffentlicht die App.
- SQL erst in Supabase ausführen (macht Tobias), dann die App hochladen.
- Das Repo ist öffentlich: keine Passwörter, Keys, Tokens oder privaten Daten in Dateien oder Chats. Anmeldungen macht Tobias.
- DNSSEC nur mit ausdrücklichem OK. Keine Käufe bei Namecheap.
- Andere Chats arbeiten im selben Ordner: kein stash, reset oder Branch-Wechsel.

## Verbindungen (wer das ändert, prüft auch …)
- `app/src/core/ids.ts` → `generator/ids.py` (müssen identisch sein, sonst geht Lernstand verloren)
- `app/src/core/types.ts`, `pack.ts` → `generator/model.py`, `schema/pack.schema.json`
- SQL-Funktionen, Fehlercodes → `app/src/core/leaderboard.ts`, `account.ts`, `app/test/leaderboard.test.ts`, `app/e2e-konto/`
- Neue Netzwerkadresse → CSP in `app/vite.config.ts`
- Texte → Selektoren in `app/test/` und `app/e2e/`; iPhone-Fassung über `native()`
- Daten, Altersgrenze, Rangliste, Konto → Datenschutz und Nutzungsbedingungen (Website),
  `docs/app-store-angaben.md`, `app/ios/App/App/PrivacyInfo.xcprivacy`

Offene Aufgaben: `tasks/todo.md`, für Tobias `docs/was-tobias-tun-muss.md`.
