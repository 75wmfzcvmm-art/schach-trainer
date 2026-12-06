# Gambi, Kartenende und Eröffnungs-Erklärungen – Entwurf

Stand 6.12.2026 · Grundlage: Wunsch von Tobias im Chat (Duolingo-Gefühl, Maskottchen, Erklärungen).

## Warum

Die App soll sich anfühlen wie Duolingo: freundlich, verständlich, motivierend – auch für Bruder und Mutter, die keine Schachexperten sind. Wer eine Karte löst, soll verstehen, **warum** der Zug richtig ist und **was die Falle war**. Wer eine Eröffnung auswählt, soll vorher sehen, **worum es in ihr geht**.

## Ziele

1. **Kartenende selbst steuern:** Nach dem letzten Zug springt die App nicht mehr automatisch weiter; ein Knopf „Weiter“ führt zur nächsten Karte.
2. **Züge einer Karte durchblättern:** Pfeile ◀ ▶ (dazu ⏮ ⏭) springen durch alle Züge der Karte – Vorspiel und Lösung. Erst verfügbar, wenn die Karte gelöst oder die Lösung gezeigt ist (sonst wäre die Lösung verraten). Das Brett ist dabei nur zum Ansehen.
3. **Maskottchen Gambi:** ein kleines, süßes Schachpferd (eigener Entwurf, keine Kopie bekannter Figuren) mit Stimmungen *freut sich, jubelt, denkt nach, warnt, neutral*, leichter Animation (blinzeln, wippen, Hüpfer beim Lösen). Gambi ersetzt den bisherigen Trainer-Kopf überall (Training, Begrüßung, Analyse).
4. **Gambi spricht** mit der Stimme aus dem Intro (ElevenLabs „Schach-Kommentator“): lobt, muntert auf, kündigt Fallen an, kommentiert gezeigte Züge und das Sitzungsende. Mehrere Varianten je Anlass, damit es nicht eintönig wird.
5. **Fallen-Erklärung je Karte:** Nach dem Lösen (oder nach gezeigter Lösung) erklärt Gambi in der Sprechblase, was hier die Falle bzw. die Idee war, z. B. „Die Falle: Nach 4.Sxe5? kommt Dg5! – Doppelangriff auf e5 und g2.“ Vor dem Lösen verrät Gambi nichts, er sagt nur, worum es geht („Dein Gegner hat gerade gepatzt – bestraf ihn!“).
6. **Eröffnungs-Erklärung:** In der Eröffnungsauswahl zeigt jede Eröffnung „So funktioniert sie“: ein Mini-Brett, das die Grundzüge Zug für Zug vorspielt (nur die Züge, die in allen Varianten gleich sind), und zu jedem Zug sein **Ziel** in einem Satz. Gambi liest die Ziele vor.
7. **Intro neu (zum Schluss):** Gambi stellt sich im Vorstellungsvideo selbst vor; das Video wird mit dem neuen Stand der App neu aufgenommen.

## Nicht-Ziele

- Keine Live-Sprachausgabe aus dem Browser: Der ElevenLabs-Schlüssel darf nie in die App (sie ist öffentlich). Alle Sätze werden vorab aufgenommen und als Dateien ausgeliefert.
- Keine gesprochene Erklärung für jede einzelne Karte (mehrere hundert Sätze ≈ 100.000 Zeichen, zu teuer). Die Erklärung je Karte steht als Text in der Sprechblase; Gambi sagt dazu eine passende kurze Zeile.
- Keine Konten, keine Server.

## Rahmen

- ElevenLabs Starter: 40.000 Zeichen/Monat, bisher ~2.900 verbraucht. Geplant: ~60 Sprüche (~3.000 Zeichen) + Eröffnungs-Ziele für 16 Eröffnungen (~6.000 Zeichen) + Intro (~1.000) ≈ 10.000 Zeichen.
- Kartenformat ändert sich (neues Feld) → Version hochzählen (v4); die App liest v3 (ohne Erklärung) und v4.
- Ton-Einstellung gilt auch für Gambi; zusätzlich Schalter „Gambi spricht“ (Standard an), damit man nur die Holz-Klänge behalten kann.
- iPhone spielt Ton erst nach einer ersten Berührung; Gambi spricht deshalb nur als Reaktion auf Züge/Knöpfe, nie beim bloßen Öffnen.

## Lösungswege (entschieden)

| Teil | Gewählt | Warum, und was es nicht ist |
|---|---|---|
| Gambi-Figur | selbst gezeichnete SVG-Figur mit Stimmungs-Varianten + CSS-Animation | Bild-KI/Lottie stehen nicht zur Verfügung; SVG ist scharf, klein, offline, färbbar im Design „Nachtblau & Messing“ |
| Sprüche | Sprüche-Liste `voice/phrases.json` → Aufnahme-Skript (lokal, mit Schlüssel aus `.env`) → `app/public/voice/*.mp3` (64 kbit/s, ~25 KB je Datei), vom Service Worker für offline gespeichert | live TTS unmöglich (Schlüssel); eine Datei je Spruch ist einfach austauschbar |
| Fallen-Erklärung | Generator erzeugt Text aus Bausteinen: Fehlerzug, Widerlegung, Bewertung und erkanntes Motiv (Gabel, Fesselung, Abzug, Doppelangriff, Matt, Figurengewinn) mit python-chess | Handgeschrieben für hunderte Karten ist nicht machbar; Bausteine bleiben nachprüfbar (Tests mit bekannten Stellungen) |
| Eröffnungs-Erklärung | von Hand geschriebene Inhalte je Katalog-Eintrag (16) in `app/src/data/guide.ts`: Grundzüge + Ziel je Zug; Anzeige im Eröffnungs-Fenster mit Mini-Brett und ◀ ▶ | die Ziele sind Erklär-Wissen, kein Rechenergebnis; 16 Einträge sind überschaubar und werden von mir schachlich geprüft |

## Etappen

1. **Kartenende:** Knopf „Weiter“, Zug-Navigation ◀ ▶ ⏮ ⏭ nach dem Lösen.
2. **Gambi:** Figur mit Stimmungen und Animation; Sprüche aufnehmen; Abspielen mit Einstellungen.
3. **Fallen-Erklärungen:** Generator-Bausteine + Tests, Kartenformat v4, Pakete (6 Repertoire-Eröffnungen) neu erzeugen; App zeigt die Erklärung nach dem Lösen.
4. **Eröffnungs-Erklärungen:** Inhalte für alle 16 Einträge, Anzeige mit Mini-Brett, gesprochene Ziele.
5. **Intro neu:** Gambi stellt sich vor; Aufnahme und Stimme neu.

Jede Etappe einzeln getestet (Unit + Ende-zu-Ende auf iPhone- und Android-Nachbildung), mit Bildschirmfoto geprüft und einzeln hochgeladen.

## Dem Bauenden überlassen

Genaue Texte der Sprüche (deutsch, kurz, freundlich, „du“), Gestaltung der Figur im bestehenden Farbsystem, Anordnung der Pfeile unter dem Brett, Zeitpunkt der Sprüche innerhalb einer Karte.
