# Zugzy – Master-Übersicht

Lern-App für Schach-Eröffnungen (PWA) mit Kartenrechner, Rangliste und Website. Stand: 2026-12-26. Antworten an Tobias auf Deutsch.

## Arbeitsweise: immer nur ein Bereich
1. Aus der Tabelle den **einen** passenden Bereich wählen und nur dessen Zusammenfassung lesen; den Skill des Bereichs benutzen (liegt lokal in `.claude/skills/`).
2. Nur Dateien dieses Bereichs öffnen. Andere Bereiche nur, wenn die Tabelle „Verbindungen“ es verlangt.
3. Nach Änderungen die Zusammenfassung des Bereichs im selben Commit nachführen.

| Bereich | Ordner | Zusammenfassung | Skill | Prüfen mit |
|---|---|---|---|---|
| App allgemein (Build, Tests, Deploy) | `app/`, `.github/` | `app/CLAUDE.md` | `zugzy-app` | tsc, vitest, Playwright |
| App-Logik | `app/src/core/`, `app/src/data/` | `app/src/core/CLAUDE.md` | `zugzy-logik` | vitest |
| Oberfläche | `app/src/ui/` | `app/src/ui/CLAUDE.md` | `zugzy-oberflaeche` | vitest, e2e, a11y |
| Kartenrechner und Inhalte | `generator/`, `app/public/{packs,motifs,notes}` | `generator/CLAUDE.md` | `zugzy-karten` | pytest, `generator check` |
| iPhone-App | `app/ios/`, `app/src/native/` | `app/CLAUDE.md`, `docs/app-store-hochladen.md` | `zugzy-app` | `scripts/ios-build.mjs`, Simulator |
| Server (Rangliste, Konto) | `supabase/` | `supabase/CLAUDE.md` | `zugzy-server` | PGlite |
| Recht, Store, Aufgaben | `docs/` | `docs/CLAUDE.md` | `zugzy-recht-store` | – |
| Website zugzy.app | `~/Projekte/zugzy-website` (eigenes Repo) | `docs/karte-website.md` | `zugzy-website` | im Browser ansehen |

## Verbindungen (hier bricht eine Änderung leicht den Nachbarbereich)
| Wenn du änderst … | … dann auch prüfen |
|---|---|
| Karten-IDs: `app/src/core/ids.ts` | `generator/ids.py` (identisch, sonst geht Lernstand verloren) |
| Kartenformat: `app/src/core/types.ts`, `pack.ts` | `generator/model.py`, `schema/pack.schema.json` |
| SQL-Funktionen oder Fehlercodes in `supabase/` | `app/src/core/leaderboard.ts`, `account.ts`, `app/test/leaderboard.test.ts` (bildet das SQL nach), `app/e2e-konto/` |
| Neue Netzwerkadresse in der App | CSP in `app/vite.config.ts` |
| Texte über Browser, Herunterladen, Home-Bildschirm | iPhone-Fassung über `native()` |
| Texte oder Beschriftungen in der Oberfläche | Selektoren in `app/test/` und `app/e2e/` |
| Datenerhebung, Altersgrenze, Rangliste, Konto | Datenschutz und Nutzungsbedingungen (Website), `docs/app-store-angaben.md`, `app/ios/App/App/PrivacyInfo.xcprivacy` |

## Feste Regeln
- Adresse und Domain der App **nie** ändern (kein Umzug auf eigene Domain, kein Repo `75wmfzcvmm-art.github.io`): Der Lernstand hängt an der Adresse.
- iPhone-App: Bundle-ID `app.zugzy` und `capacitor://localhost` **nie** ändern (Lernstand).
- Commit nur, wenn Tobias darum bittet. Push nur über GitHub Desktop nach seiner Freigabe; die Kommandozeile hat keine GitHub-Anmeldung.
- Jeder Push auf `main` veröffentlicht die App.
- Bei Änderungen am SQL: erst in Supabase ausführen, dann die App hochladen.
- Keine Passwörter, Keys, Tokens oder private Daten in Dateien oder Chats (das Repo ist öffentlich). Anmeldungen macht Tobias selbst.
- DNSSEC nur mit ausdrücklichem OK. Keine Käufe bei Namecheap.
- `docs/video/` gehört nicht in Commits.

## Mehr
`README.md` (Überblick), `tasks/plan.md` und `tasks/todo.md` (Plan), `docs/superpowers/specs/` (Designs).
Offene Aufgaben von Tobias: `docs/was-tobias-tun-muss.md`.
