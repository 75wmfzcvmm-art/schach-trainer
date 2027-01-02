# Gambis neue Stimme (Stand 2026-12-23)

Stimme `nzFihrBIvB34imQBuxub` (Tobias 2026-12-23 nach Hörprobe; „Jofra“ klang nicht gut). ElevenLabs, Modell eleven_v4,
stability 0.55, similarity 0.75. Akzente stark: „[extremely heavy … accent]“, stability 0.3, similarity 0.6.
Skript: `scripts/record_voice.py` (`--count` zählt ohne Kosten). Den Schlüssel setzt nur Tobias in seinem Terminal.

## Was aufgenommen wird (Zählung mit `--count`)
| Schritt | Befehl | Inhalt | Zeichen = Credits | Größe |
|---|---|---|---|---|
| 1 | ohne Option | 57 Sprüche, 16 Eröffnungs-Führungen | ≈ 7.200 | ≈ 3 MB |
| 2 | `--accent all` | Sprüche mit starkem Akzent (7 Akzente) | ≈ 27.100 | ≈ 10 MB |
| 3 | `--texts` | Merksätze, Erklärteile, „Nicht verwechseln“, feste Trainingssätze (3.831 Texte) | ≈ 269.300 | ≈ 140 MB |
| | | zusammen | ≈ 303.600 | ≈ 150 MB |

Die Dateien aus Schritt 3 lädt die App erst, wenn sie abgespielt werden, nicht beim Installieren.
Züge werden in Sprechform umgewandelt: „4…fxe5“ → „f-Bauer schlägt e5“, „5.Dh5+“ → „Dame h5, Schach“, „0-0“ → „kurze Rochade“.
Doppelungen werden vermieden: Steht im Satz schon „Schach“ oder „matt“, kommt es nicht noch einmal dazu; folgt „schlägt den …“ oder „schlägt zurück“, wird aus „Sxe5“ „Springer nach e5“. Nach „!“ oder „?“ vor einem neuen Satz folgt ein Punkt (Pause).

### Nachaufnahmen 23.12.2026 (ElevenLabs-Plugin)
Nach diesen Regeln änderten sich 307 Texte. Neu aufgenommen über das Plugin (128 kbit/s statt 64), sortiert nach Schwere:
- Stufe 3 (doppeltes „Schach“/„matt“): alle
- Stufe 2 (doppeltes „schlägt“): alle bis auf 22 lange Sätze
- Stufe 1 (nur fehlende Pause, 75 Texte): noch alte Aufnahme

`python3 scripts/record_voice.py --count --texts` zeigt den Rest (Stand 02.01.2027 nach der Überarbeitung: 5.537 Aufnahmen, ≈ 378.000 Zeichen; dazu 67 Führungen der 14 neuen Eröffnungen, ≈ 4.700 Zeichen); nach dem nächsten Monats-Guthaben mit `--texts` aufnehmen.

## Was Gambi danach vorliest
- Sprüche zu Aufgabe, Lob, Fehler, Rundenende und Begrüßung, mit Akzent der Eröffnung
- nach dem Lösen „Die Idee dahinter:“ und den Merksatz
- Warum?-Blatt beim Öffnen: Merksatz, Warum, Was droht, Vorsicht, Was du davon hast; „Nicht verwechseln“ beim Aufklappen
- jeden Schritt von „Am Brett zeigen“
- feste Trainingssätze wie „So geht es weiter:“ oder „Versuch 2 von 3. Schau genau hin.“

## Was still bleibt
- Mittelspiel-Pläne, „Der Plan“ und „In dieser Stellung“ (Engine-Sätze)
- der Aufgabensatz unter der Überschrift sowie Gambis Sätze auf Heute und in der Analyse
- Sätze, die erst beim Spielen entstehen: Drohung nach einem Fehlzug, „Hier funktioniert … nicht“, Zug-Notizen

## Reihenfolge beim Hochladen
Erst aufnehmen, dann Texte, MP3s und `scripts/voice-manifest.json` **zusammen** committen.
Vorher passen Sprechblase und alte Aufnahmen nicht zusammen. Ohne Manifest würde der nächste Lauf alles neu aufnehmen.
Ändern sich Karten-Texte, `--texts` erneut laufen lassen (nimmt nur Geändertes auf) und alte Dateien mit `--texts --prune` entfernen.

## Neue Sprüche (Stufe A)
Weniger Ausrufezeichen, keine Wörter wie „Wahnsinn“, „on fire“ oder „Unaufhaltsam“, kurzes Lob.

| ID | bisher | neu |
|---|---|---|
| welcome-1 | Hi, ich bin Gambi! Lass uns zusammen deine Eröffnungen trainieren. | Hi, ich bin Gambi. Lass uns zusammen deine Eröffnungen üben. |
| welcome-2 | Schön, dass du da bist! Ich bin Gambi, dein Schach-Trainer. | Schön, dass du da bist. Ich bin Gambi und trainiere mit dir. |
| start_trap_punish-1 | Dein Gegner hat gerade gepatzt. Findest du die Strafe? | Dein Gegner hat gerade gepatzt. Findest du die Antwort? |
| start_trap_punish-2 | Hier hat der Gegner einen Fehler gemacht. Bestraf ihn! | Der Gegner hat einen Fehler gemacht. Mal sehen, ob du ihn erwischst. |
| start_trap_punish-3 | Achtung, hier wartet eine Chance auf dich! | Hier wartet eine Chance auf dich. |
| start_trap_avoid-1 | Vorsicht, hier lauert eine Falle! | Vorsicht, hier lauert eine Falle. |
| start_trap_avoid-2 | Nicht reinfallen! Was ist hier der sichere Zug? | Was ist hier der sichere Zug? |
| start_trap_avoid-3 | Ein Zug sieht hier verlockend aus. Lass dich nicht täuschen! | Ein Zug sieht verlockend aus. Lass dich nicht täuschen. |
| start_key_move-1 | Was würde ein Meister hier spielen? | Was würde ein Meister hier spielen? |
| start_key_move-2 | Finde den Schlüsselzug! | Such dir den Schlüsselzug. |
| start_key_move-3 | Hier gibt es einen starken Plan. Siehst du ihn? | Hier gibt es einen guten Plan. Siehst du ihn? |
| start_line-1 | Spiel die Eröffnung von Anfang an! | Spiel die Eröffnung von Anfang an. |
| start_line-2 | Zeig mir die Hauptlinie! | Zeig mir mal die Hauptlinie. |
| start_line-3 | Ab Zug eins, los geht's! | Ab Zug eins. Los geht's. |
| start_motif-1 | Hier steckt eine Taktik drin. Findest du sie? | Hier steckt eine Taktik drin. Findest du sie? |
| start_motif-2 | Schau genau hin, hier gibt es etwas zu holen! | Schau genau hin, hier gibt es was zu holen. |
| start_my_mistake-1 | Diese Stellung kennst du aus deinen Partien. Diesmal klappt's! | Die Stellung kennst du aus deinen Partien. Diesmal klappt's. |
| start_my_mistake-2 | Hier hast du früher danebengegriffen. Jetzt machst du es besser! | Hier lief es früher schief. Jetzt machst du es besser. |
| correct-1 | Stark! | Stark. |
| correct-2 | Genau so! | Genau so. |
| correct-3 | Sauber gespielt! | Sauber gespielt. |
| correct-4 | Richtig! | Richtig. |
| correct-5 | Das sitzt! | Das sitzt. |
| correct-6 | Super Zug! | Schöner Zug. |
| correct-7 | Perfekt! | Passt. |
| correct-8 | Ja, genau! | Ja, genau. |
| combo-1 | Du bist on fire! | Du bist richtig drin. |
| combo-2 | Wahnsinn, schon wieder richtig! | Schon wieder richtig. Das macht Spaß. |
| combo-3 | Was für eine Serie! | Schöne Serie. |
| combo-4 | Unaufhaltsam! | Läuft bei dir. |
| alternative-1 | Auch gut! Gemeint war aber ein anderer Zug. | Auch gut. Gemeint war aber ein anderer Zug. |
| alternative-2 | Spielbar! Der Hauptzug ist aber ein anderer. | Spielbar. Der Hauptzug ist aber ein anderer. |
| wrong_first-1 | Uff, knapp daneben! | Knapp daneben. |
| wrong_first-2 | Nicht ganz. Schau, was jetzt droht. | Nicht ganz. Schau, was jetzt droht. |
| wrong_first-3 | Hoppla! Der Gegner hat eine Antwort. | Hoppla, der Gegner hat eine Antwort. |
| wrong_first-4 | Fast! | Fast. |
| wrong_second-1 | Noch ein Versuch, du schaffst das! | Noch ein Versuch. Du schaffst das. |
| wrong_second-2 | Nicht aufgeben, schau genau hin! | Schau noch mal genau hin. |
| wrong_second-3 | Denk an die Drohung! | Denk an die Drohung. |
| wrong_last-1 | Kein Problem, ich zeig dir den Zug. | Kein Problem, ich zeig dir den Zug. |
| wrong_last-2 | Das war knifflig. Schau mal her. | Das war knifflig. Schau mal her. |
| move_shown-1 | So geht's weiter. Jetzt du! | So geht's weiter. Jetzt du. |
| move_shown-2 | Merk dir den Zug, und weiter! | Merk dir den Zug, dann geht's weiter. |
| solution-1 | Schau, so geht die Lösung. | Schau, so geht die Lösung. |
| solution-2 | Pass auf, so wird's gespielt. | Pass auf, so wird's gespielt. |
| practice-1 | Jetzt du, spiel es nach! | Jetzt du. Spiel es nach. |
| practice-2 | Und jetzt selbst nachspielen! | Und jetzt selbst nachspielen. |
| solved_after_help-1 | Geschafft! Die Karte kommt gleich nochmal. | Geschafft. Die Karte kommt gleich nochmal. |
| solved_after_help-2 | Gut gemacht! Wir üben das gleich noch einmal. | Gut gemacht. Wir üben das gleich noch einmal. |
| explain-1 … 4 | Und das war die Falle: / Schau, darum ging's: / Das war der Trick: / Die Idee dahinter: | unverändert |
| session_done-1 | Training geschafft! Ich bin stolz auf dich. | Training geschafft. Hat Spaß gemacht mit dir. |
| session_done-2 | Super Sitzung! Bis morgen! | Gute Runde. Bis morgen. |
| session_done-3 | Klasse! Morgen geht's weiter. | Klasse. Morgen geht's weiter. |
| session_done-4 | Das war richtig stark heute! | Das war heute richtig gut. |

Die Akzent-Sprüche werden genauso entschärft, zum Beispiel „Mamma mia, du bist on fire!“ → „Mamma mia, du bist richtig drin.“

## Neu dazu (bisher stumm, Stufe A)
- Aufgabensätze (`taskSentence`): 9 Sätze, z. B. „Hier lauert eine Falle. Finde den sicheren Zug.“
- Feste Sätze im Training: „So entsteht die Stellung …“, „So geht es weiter:“, „Jetzt du – spiel es selbst nach.“, „Nicht ganz – ich zeig's dir nochmal.“, „Versuch 2 von 3 – schau genau hin.“, „Versuch 3 von 3 – schau genau hin.“, „Wieder 3 Versuche.“
- Heute: „Für heute ist alles geschafft. Lust auf neue Karten?“, „Alles erledigt für heute. Morgen geht's weiter.“
- Analyse: „Finde einen besseren Zug.“, „Zeig mir deine chess.com-Partien – ich finde, wo du immer wieder Punkte verlierst.“
- Gambis Ersatzsätze (`PHRASES` in Coach.tsx), ebenfalls ruhiger: „Wahnsinn!“ → „Volltreffer.“, „Du bist on fire!“ → „Läuft bei dir.“, „Wie ein Großmeister!“ → „Wie ein Großmeister.“
- Zusammengesetzte Sätze wie „Nicht ganz. Schau, was jetzt droht.“ plus Drohung werden nacheinander gespielt, nicht abgeschnitten.
