# Gambi spricht mit Jofra – Vorschlag (2026-12-22, noch nichts aufgenommen)

Stimme: „Jofra – Expressive & Neutral Narrator“ (ElevenLabs, Modell eleven_v4).
Einstellungen: stability 0.55, similarity 0.75. Das ist etwas ruhiger als deine Hörprobe mit 0.50.
Skript: `scripts/record_voice.py`. Schlüssel und Voice-ID setzt nur Tobias in der Umgebung.

## Was Gambi heute spricht und was nicht
| Stufe | Inhalt | Umfang | Kosten | Größe |
|---|---|---|---|---|
| A | 57 Sprüche, 16 Eröffnungs-Führungen, Aufgabensätze, feste Sätze im Training, Heute, Analyse | ≈ 9.000 Zeichen, ≈ 190 Dateien | ≈ 9.000 Credits | ≈ 4 MB |
| A+ | Sprüche mit Akzent (7 Akzente) | ≈ 27.000 Zeichen | ≈ 27.000 Credits | ≈ 10 MB |
| B | Karten-Erklärungen (Warum, Was droht, Was du davon hast, Nicht verwechseln) | ≈ 230.000 Zeichen, ≈ 6.000 Dateien | ≈ 230.000 Credits | ≈ 100 MB |
| C | Zug-Notizen und Reisen (Varianten, Plan, Falle) | ≈ 340.000 Zeichen | ≈ 340.000 Credits | ≈ 150 MB |

Heute gesprochen werden die 57 Sprüche, die Führungen und die Akzent-Sprüche, alles noch mit der alten Stimme.
Nicht gesprochen werden alle Karten-Erklärungen, das Warum?-Blatt, die Aufgabensätze und Sätze wie „So geht es weiter:“.

B und C wären nur sinnvoll:
- nach der laufenden Überarbeitung der Erklärungen, sonst ist das Geld weg, sobald sich die Texte ändern;
- mit Zügen in Sprechform („Dame h5 Schach“ statt „5.Dh5+“);
- nur bei Bedarf geladen, nicht beim Installieren der App.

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
| solved_after_help-1 | Geschafft! Die Karte kommt gleich nochmal. | Geschafft. Die Karte kommt gleich noch mal. |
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
