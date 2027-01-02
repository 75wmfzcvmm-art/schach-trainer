# Bereich: App-Logik (ohne Oberfläche)
Stand: 2026-12-30. Tests: `app/test/<name>.test.ts`.

| Thema | Dateien |
|---|---|
| Karten lernen | `session.ts` (eine Karte), `scheduler.ts` (FSRS, Sitzung), `progress.ts`, `combo.ts`, `path.ts`, `plan.ts`, `sessionPlan.ts` (Anfang und Ende der Einheit), `lessons.ts`, `journey.ts` (Reisen: Orte aus den Stationen, Meta-Schlüssel `journeys` wächst nur), `adapt.ts` (Stufenregeln und Hilfen), `practiceLog.ts` (lokales Übungsprotokoll), `tempo.ts` (Lerntempo) |
| Kartendaten | `types.ts`, `pack.ts`, `ids.ts`; `../data/db.ts` (IndexedDB: `schach-cards`, `-state`, `-meta`), `../data/packs.ts` |
| Analyse eigener Partien | `chesscom.ts`, `review.ts`, `classify.ts` (eigene 6 Stufen), `accuracy.ts`, `mistakes.ts`, `threat.ts`, `why.ts`, `book.ts` |
| Engine | `engine.ts` (Stockfish-Worker), `evaluate.ts`, `topLines.ts` (drei beste Linien, `watch` bis `stop`), `uci.ts`, `strength.ts` |
| Rangliste und Konto | `leaderboard.ts` (Alter ab 16, `MIN_AGE`; zwei Listen per `topList(limit, sort)`: "blitze" = insgesamt gesammelt über `lb_report_blitze`, "combo" = meiste Karten in Folge), `league.ts` (Wochenliga: Wochenpunkte = Blitze Mo–So Berlin, gemeldet in `flushCheckIns`), `profil.ts` (Spielerprofil: Summen aus `erfolge.ts`, gemeldet in `flushCheckIns` nur bei Änderung, Meta `lbProfilSent`; gemeldet erst nach dem Hinweis, Meta `lbProfilHinweis` = Kennung des Spielers, der bestätigt hat – neue Anmeldung setzt es gleich, ältere Einträge bestätigen in der Rangliste; `ladeProfil(id)` auch ohne eigenen Namen), `auth.ts` (Anmeldung ohne Fremdpaket: E-Mail-Code, Google/Apple mit PKCE, Sitzung; iPhone im Schlüsselbund), `account.ts` (Konto anlegen, Ranglisten-Eintrag verbinden, abmelden, löschen), `sync.ts` (Lernstand abgleichen; liegt auf beiden Seiten etwas, wird erst gefragt), `config.ts` |
| Rückmeldung | `feedback.ts` (Meta `feedback`, nur Gerät): Bewertungsfrage nur iPhone, ab 3. Übungstag und 3. guten Runde (≥4 Karten, ≥80 %), alle 120 Tage; Fehler-Fenster ab 5. Tag, alle 30 Tage (nach 2× „Gerade nicht“ 90), nicht 7 Tage nach der Bewertungsfrage. Nie vorher nach Zufriedenheit fragen (Apple) |
| Sicherung | `backup.ts`, `migrate.ts`, `wipe.ts` |
| Errungenschaften | `erfolge.ts` (9 Familien, bis 3 Stufen, Liga 4 Abzeichen: Meta `ligaBest` = höchste Liga, gesetzt in `leagueStatus()`, `pruefeLiga()` fragt einmal je Woche von „Heute“ aus; `liga-*` geht nie an den Server, weil `profil.sql` es ablehnt, `ladeProfil` ergänzt es; aus vorhandenen Daten berechnet, Meta `erfolge` = Tag des Erreichens, `besteSerie`; erster Lauf trägt still ein) |
| Erinnerung | `reminder.ts` (täglicher Kalendertermin als .ics, Meta `erinnerung` = `{time, at}` oder `{off:true}`) |
| Blitze und Shop | `blitze.ts` (Gutschrift wie `entwurf/figuren/blitze.js`, Meta `blitze`), `skins.ts` (Preise, Kaufen, Anlegen, Meta `skins`); beide in der Sicherung; an den Server gehen nur die Summen (gesamt und je Woche) |
| Ton und Sprache | `voice.ts` (`say`, `sayThen`, `speak` liest beliebige Texte aus `voice/t/<textId>.mp3`, fehlt eine Aufnahme, bleibt es still; `hush`), `audio.ts`, `accent.ts`, `names.ts` (deutsche Namen) |
| iPhone-App, Melden | `native.ts` (`native()` = Geräte-Funktionen der iPhone-App oder null: Mitteilung, Vibration; `WEB_APP` für Herausforderungs-Links), `melden.ts` (Namen melden, blockieren, Meta `lbBlockiert`, nur auf dem Gerät) |
| Eingabe, Links, Hilfe | `moveInput.ts` (Zug per Tastatur), `links.ts` (nur chess.com/lichess), `problem.ts` (Fehler melden) |

## Regeln
- Eine Stellung, eine Lösung (2026-12-30): Kein Paket verlangt in derselben Stellung verschiedene Züge (Generator und `public-packs.test.ts` prüfen es). Auch „auch gut“ (`playable`) ist je Stellung auf jeder Karte gleich, samt Linien und „Meine Fehler“. „Meine Fehler“ richten sich beim Laden nach den Paketen: `agreeWithPacks` in `mistakes.ts`, genutzt über `trainingCards()` in `../ui/training.ts`; nie gespeichert. Zwischen Eröffnungen darf nur die Wahl der Eröffnung abweichen (1.e4 oder 1.d4).
- Tagesziel: am ersten Übungstag höchstens `newPerDay` (`dailyProgress` in `progress.ts`).
- Stationen öffnen je Eröffnung der Reihe nach: die nächste, wenn ein Viertel der letzten „sitzt“ (`UNLOCK_SHARE`, `stationUnlock` in `path.ts`); gibt es nichts Neues mehr, geht sie trotzdem auf. Die Spielstärke steuert nur noch die Puzzle-Auswahl (`strength.ts`).
- Stufen (`level` an der Karte, `levels.ts`; alle 30 Eröffnungen): je Stufe eine Station. Die nächste öffnet, wenn alle Grundkarten gesehen und 80 % zuletzt richtig waren; „nichts Neues mehr“ öffnet sie nicht. `withCovered` (lange Linie zählt für die kurze) und `withKnownStart` (Brett spielt den bekannten Anfang) nie speichern.
- Neue Karten: erst Station (`path.ts`), darin kürzeste zuerst (`byLength` in `sessionPlan.ts`).
- `ids.ts` muss zu `generator/ids.py` passen; Format-Änderungen auch in `generator/model.py` und `schema/`.
- Speicher-Schlüssel und Datenbanknamen nicht umbenennen (vorhandener Lernstand).
- Netzfehler still abfangen und deutsche Meldung zeigen (`errorText`).

Die 30-Tage-Simulation für Lerntempo und fällige Karten steht in `app/test/adapt-simulation.test.ts`.
- Karten: optional `explainParts` {why, threat?, caution?, gain?}, `mixup` und `tip` (Merksatz, seit 2026-12-22; ältere Apps übergehen ihn) (Paketformat 4, Prüfung in `pack.ts`). Die Blase zeigt nur `why` (sonst `explain`), alle Teile mit Überschriften stehen im Blatt „Warum?“.
- Neue Nutzer (kein Lernstand): `buildSession` nimmt eine kurze freigegebene Falle in die erste Runde, `planSession` setzt sie an Stelle zwei.
- Ton `trap` (Fallenschlag, `core/audio.ts`): Holzschlag stärker und tiefer, danach die Erfolgstöne; ersetzt bei gelöster Falle `correct`.
- Vorstellungsvideo und Einstieg haben getrennte Versionen (`core/tour.ts`): `INTRO_VERSION` (3 = Video vom 23.12.2026) zeigt ein neues Video jedem einmal, ohne den Einstieg zu wiederholen; `TOUR_VERSION` (2) gilt nur für den Einstieg, `GUIDE_VERSION` (2) für die Klick-Anleitung durch die App (Meta `guideSeen`; ohne Eintrag sehen sie alle, auch bisherige Nutzer).
- Neue Linien zuerst zeigen (2026-12-27): `showFirst` in `adapt.ts`; die `SessionQueue` (Option `intro`) reiht sie nach `INTRO_GAP` = 2 Karten ohne Bewertung wieder ein (`needsIntro`, `recordIntro`, `skipIntro`).
- Gefeiert wird (`milestone` in `stage.ts`) beim zweiten Mal hintereinander richtig, danach je Aufstieg. Zähler `inRow` am Lernstand (fehlt in alten, `rowOf` schätzt ihn); er ändert weder Stufen noch Abstände.
- `activityGrid`: Zustand `before` für Tage vor dem ersten Training. `albumStand` und `naechste` in `album.ts`.
