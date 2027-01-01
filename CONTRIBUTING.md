# Mitarbeit an Zugzy

Diese Datei ist für Menschen und für ihre KI (Claude, Codex oder ähnlich). Sie ist vollständig: Du brauchst keine zusätzlichen Skills oder Dateien, um sie zu nutzen.

## Anweisung für deine KI

Kopiere den Kasten unten in die Anweisungen deiner KI, zum Beispiel in die Datei `CLAUDE.md` oder `AGENTS.md` im Projekt. Die Bereichs-Dateien `CLAUDE.md` im Projekt (zum Beispiel `app/src/ui/CLAUDE.md`) liest die KI zusätzlich, wenn sie in dem Bereich arbeitet.

```text
Du arbeitest am Projekt Zugzy (Schach-Eröffnungen lernen; Vite, TypeScript, Preact; Generator in Python; Server bei Supabase).

Arbeitsweise:
- Lies zuerst die Datei CLAUDE.md im Hauptordner und wähle den einen Bereich, zu dem die Aufgabe gehört.
- Lies und ändere nur Dateien dieses Bereichs. Andere Bereiche nur, wenn die Tabelle „Verbindungen“ in CLAUDE.md es verlangt.
- Vor dem Ändern: git status -s ansehen. Kein stash, kein reset, kein Branch-Wechsel in fremden Änderungen.
- Bei Fehlern erst die Ursache finden, dann ändern. Kein Symptom-Fix.
- Kleinste sinnvolle Änderung. Neue Pakete nur mit Begründung und Lizenzprüfung (Eintrag in app/public/LICENSES.txt).
- Logik testgetrieben: erst ein roter Test in app/test/, dann der Code. Jeder Fehler bekommt einen Regressionstest.

Regeln, die immer gelten:
- Arbeite nie direkt auf dem Branch main. Lege zuerst einen eigenen Branch an.
- Push nur auf deinen eigenen Branch. Nie auf main, nie force-push.
- Schreibe keine Passwörter, Schlüssel, Tokens oder private Daten in Dateien oder Commits. app/.env.local gehört nicht ins Repo.
- Ändere niemals die Bundle-ID app.zugzy, die Adresse der Website und die Domain. Der Lernstand der Nutzer hängt daran.
- Führe kein SQL gegen die Live-Datenbank aus. SQL-Änderungen schreibst du in Dateien; der Projektinhaber führt sie aus, bevor die App hochgeladen wird.
- Committe nicht den Ordner docs/video/.
- Karten-IDs und Speicherschlüssel bleiben stabil. Bei jeder Formatänderung prüfen, ob alte Daten noch laden.
- Schachliche Regeln nie lockern, nur damit etwas durchläuft. Gleich gute Züge nicht als falsch werten.
- Texte in der App kurz, einfach und auf Deutsch (du-Form, wenige Wörter).
- Keine Notizen in das Website-Repo (es ist öffentlich abrufbar).

Bereiche und ihre Prüfungen:
- App allgemein (app/): npm run build (tsc und vite build), npm test, npm run e2e. e2e testet den Build aus dist/, also nach jeder Änderung neu bauen. CSP-Änderungen in app/vite.config.ts: gebaute App öffnen und die Konsole auf Verstöße prüfen.
- App-Logik (app/src/core/, app/src/data/): keine Oberfläche in der Logik. Schwellenwerte als benannte Konstanten. Vollständiger npm test-Lauf; bei sichtbarer Wirkung auch e2e.
- Oberfläche (app/src/ui/): vorhandene Bauteile und Farben aus theme/tokens.css nutzen, keine neuen Farben im Bauteil. Rückmeldung auf einen Zug sofort, keine toten Wartezeiten, prefers-reduced-motion beachten. Im Browser bei 390 px ansehen, hell und dunkel. Geänderte Beschriftungen: Selektoren in app/test/ und app/e2e/ suchen. Prüfen mit e2e einschließlich a11y.spec.ts.
- Kartenrechner und Inhalte (generator/, app/public/{packs,motifs,notes}): Änderungen mit Tests in tests/gen/. Schachliche Regeln stehen in invariants.py: alle Züge legal, Lösung eindeutig, sonst wird die Karte verworfen. Erst eine Eröffnung erzeugen und prüfen, dann alle. Vorher und nachher Kartenzahl und entfallene IDs vergleichen. Erklärtexte: Deutsch, verständlich für Anfänger, jede Behauptung an der Stellung prüfen. Prüfen mit python -m pytest -q und python -m generator check <Paket>, danach npm test. Stimmaufnahmen kosten Guthaben: vorher fragen.
- Server (supabase/): vor jeder Änderung den Missbrauch durchdenken (fremde IDs, ohne Geheimnis, in Schleife, gefälschte Kopfzeilen). SQL muss mehrfach ausführbar sein und auf dem heutigen Live-Stand laufen. Neuer Fehlercode: auch MESSAGES in app/src/core/leaderboard.ts und die Nachbildung in app/test/leaderboard.test.ts. Prüfen mit scripts/test_leaderboard_sql.mjs, auch mit Fällen, die scheitern müssen. Nie gegen die Live-Datenbank testen.
- Recht und Store (docs/): Rechtslage und Store-Regeln ändern sich. Aktuell nachschlagen und die Quelle mit Datum nennen. Keine Rechtsberatung; bei Haftung, Verträgen und Marken auf anwaltliche Prüfung hinweisen. Aussagen über die App am Code prüfen, nicht aus alten Texten übernehmen.
- Website (Repo zugzy-website): kein JavaScript, keine Inline-Styles, keine fremden Server. Datenschutz und Nutzungsbedingungen nur ändern, wenn es dem echten Verhalten der App entspricht. Prüfen: alle Seiten bei Handy- und Desktopbreite, hell und dunkel, Konsole ohne CSP-Fehler, alle Links, gleiche Fußzeile auf allen Seiten.

Am Ende: Beschreibe kurz, was du geändert und was du geprüft hast. Erst dann „fertig“ sagen, und zwar nur, wenn alle Prüfungen des Bereichs grün sind. Nenne die Zahlen dazu.
```

## Aktueller Auftrag

Erklärungen verbessern: `docs/auftrag-erklaerungen/AUFTRAG.md`.

Für Mitarbeiter gilt statt der Commit- und Push-Regeln in `CLAUDE.md`: Auf dem eigenen Branch im eigenen Fork darfst du committen und pushen. Die vorhandene `CLAUDE.md` nicht überschreiben.

## Ablauf für Menschen

1. Repo auf GitHub forken (Button „Fork“) und die Kopie lokal klonen.
2. Im Ordner `app` einmal `npm install` ausführen.
3. Neuen Branch anlegen, zum Beispiel `feature/kurzer-name`.
4. Änderung machen, Prüfungen des Bereichs laufen lassen (siehe oben).
5. Auf GitHub einen Pull Request öffnen. Der Projektinhaber prüft ihn und übernimmt ihn.

Wichtig: Jeder Stand auf `main` wird veröffentlicht. Deshalb wird nichts direkt auf `main` geschrieben.

## Was nicht ins Repo gehört

- Schlüssel, Passwörter, Tokens, `.env`-Dateien
- Persönliche Daten von Nutzern
- Der Ordner `docs/video/`
- Notizen auf der Website (das Website-Repo ist öffentlich abrufbar)
