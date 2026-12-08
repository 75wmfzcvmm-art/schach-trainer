# Rangliste, Gambi mit Akzent, Stärken/Schwächen, freie Analyse – Entwurf

Stand 8.12.2026 · Grundlage: Wünsche von Tobias im Chat; Rangliste: öffentlich für alle, Weg A (Supabase, Serie serverseitig gezählt).

## Warum

Die App soll mehr motivieren (Wettbewerb über die Serie), lebendiger wirken (Gambi passt sich der Eröffnung an), beim Auswählen besser beraten (wofür taugt eine Eröffnung, wo ist sie angreifbar) und nach dem Lösen Neugier zulassen („was wäre, wenn …?“).

## Ziele

1. **Benutzername beim Start:** Beim ersten Öffnen (und einmalig für bestehende Nutzer) wählt jeder einen öffentlichen Benutzernamen (3–20 Zeichen, Buchstaben/Ziffern/_/-, eindeutig, grobe Wortsperre). Änderbar in den Einstellungen; dort auch „Aus der Rangliste löschen“.
2. **Öffentliche Rangliste nach Serie:** Alle Nutzer, sortiert nach aktueller Serie (Gleichstand: längste je erreichte Serie, dann früheste Anmeldung). Auf „Heute“ ein Ausschnitt (Top 5 + eigener Platz), dazu eine ganze Liste (Top 100).
3. **Serie zählt der Server:** Die App meldet nach dem ersten gelösten Rätsel eines Tages „heute trainiert“ (mit ihrem Kalendertag). Der Server nimmt nur heute oder gestern (Spielraum für Zeitzonen und kurz offline) und zählt die Serie selbst. Ohne Netz wird die Meldung nachgeholt.
4. **Gambi mit Akzent:** Bei einer Karte spricht Gambi Deutsch mit dem Akzent der Eröffnung: Italienisch/Sizilianisch → italienisch, Französisch → französisch, London/Damengambit (Weiß) → englisch, Schottisch → schottisch, Wiener Partie → österreichisch, Skandinavisch → skandinavisch, Königsindisch → indisch; ohne Landesbezug (Slawisch, Caro-Kann, …) die bisherige Stimme. Gilt für alle 57 Sprüche; Intro und „So funktioniert sie“ bleiben wie sie sind.
5. **Stärken und Schwächen** je Eröffnung (alle 16): je 2–3 kurze Punkte, von Hand geschrieben und schachlich geprüft, im Eröffnungsfenster unter „So funktioniert sie“.
6. **Freie Analyse nach dem Rätsel:** Nach dem Lösen (oder gezeigter Lösung), solange „Weiter“ nicht gedrückt ist, lässt sich das Brett frei weiterziehen – beide Seiten, ab der gerade gezeigten Stellung, mit Bewertungsbalken. „Zurück zur Lösung“ stellt die Kartenstellung wieder her. Freie Züge zählen nicht für die Wertung.

## Nicht-Ziele

- Keine Konten mit Passwort/E-Mail; das Gerät hält eine geheime Kennung. Geht das Gerät verloren, ist der Name weg (Sicherung der Kennung über die vorhandene Datensicherung).
- Keine Freundeslisten, keine Nachrichten, keine anderen Ranglisten als die Serie.
- Kein vollständiger Schutz vor Betrug: Wer täglich ein Rätsel löst, hat eine Serie – genau das soll sie zeigen.
- Kein Server, wenn die Zugangsdaten fehlen: Dann blendet die App Rangliste und Namenswahl einfach aus.

## Rahmen

- Supabase (kostenlose Stufe). Tobias legt das Konto und Projekt an (darf Claude nicht) und trägt Projekt-URL und öffentlichen Schlüssel als GitHub-Secrets `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` ein; lokal in `app/.env.local` (nie eingecheckt). Der öffentliche Schlüssel darf ihn der App, nicht aber in den Chat.
- Datenbank-Schema, Zugriffsregeln und Server-Funktionen liegen als SQL-Datei im Repository; Tobias fügt sie einmal im SQL-Editor von Supabase ein (Anleitung Schritt für Schritt).
- Der öffentliche Schlüssel darf nur: Rangliste lesen, Namen anmelden/ändern/löschen und „heute trainiert“ melden – alles über Server-Funktionen, die die geheime Gerätekennung prüfen; direkter Tabellenzugriff ist gesperrt.
- Keine neue Programm-Bibliothek: die App spricht die Supabase-Schnittstelle mit `fetch` an.
- ElevenLabs: 57 Sprüche ≈ 1.800 Zeichen je Akzent, 7 Akzente ≈ 13.000 Zeichen; frei sind ~34.000 bis 6.1.2027. Aufnahmen werden wie bisher mit Spracherkennung stichprobenartig geprüft.
- Akzent-Dateien zusätzlich ~1,5 MB; sie werden nicht vorab für offline gespeichert, sondern beim ersten Abspielen (fehlt eine Datei, spielt die normale Stimme).

## Lösungswege (entschieden)

| Teil | Gewählt | Warum, und was es nicht ist |
|---|---|---|
| Rangliste | Supabase mit Server-Funktionen (Weg A) | Tobias’ Wahl; Serie serverseitig, damit niemand sich an die Spitze schreibt |
| Akzente | gleiche ElevenLabs-Stimme mit Akzent-Anweisung im Text (eleven_v4-Tags); klingt das nicht überzeugend, je Land eine umgebaute Stimme (Voice Remix) | Gambi soll Gambi bleiben, nur gefärbt; vorher kurzer Hörtest mit 3 Sprüchen je Akzent |
| Stärken/Schwächen | handgeschrieben in `guide.json` | Erfahrungswissen, kein Rechenergebnis; 16 Einträge überschaubar |
| Freie Analyse | Brett nach dem Lösen wieder bespielbar, eigene Zugliste neben der Karte | gleiche Bedienung wie beim Lösen, kein eigener Bildschirm |

## Etappen

1. Stärken/Schwächen (klein, sofort sichtbar).
2. Freie Analyse nach dem Rätsel.
3. Gambi mit Akzent (Hörtest → Aufnahmen → Auswahl nach Eröffnung).
4. Rangliste: SQL + Anleitung für Tobias; App mit Namenswahl, Meldung, Rangliste (zuerst gegen eine Test-Nachbildung des Servers, dann gegen das echte Projekt, sobald Tobias es angelegt hat).

Jede Etappe einzeln getestet (Unit + Ende-zu-Ende auf iPhone- und Android-Nachbildung) und mit Bildschirmfoto geprüft; hochgeladen wird nach Rückfrage.

## Dem Bauenden überlassen

Genaue Texte, Wortsperrliste, Gestaltung der Rangliste (Medaillen für Platz 1–3, eigener Platz hervorgehoben), Platz der Rangliste in der Navigation, Akzent-Anweisungen je Land, Darstellung der freien Züge.
