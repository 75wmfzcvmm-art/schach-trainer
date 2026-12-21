# Zugzy reduzieren und Effekte veredeln (Entwurf)

Stand: 2026-12-21. Weg A von Tobias freigegeben („Ja, aufschreiben“), dieser Text noch nicht.

## Ziel
**USP:** „Du verstehst jeden Zug und stellst deine erste Falle noch heute.“

Die App zeigt nur noch, was darauf einzahlt. Wenige Momente fühlen sich dafür richtig gut an.

Warum Leute bleiben sollen (Annahme, noch nicht durch Tester belegt): schneller erster Erfolg, die Falle klappt in einer echten Partie, kurze tägliche Runde mit Serie, sichtbarer Fortschritt auf der Reise.

Nicht-Ziele: neue Funktionen, neue Karten, Änderungen am Server, neue Adresse.

## Wege
| Weg | Kern | Abwägung |
|---|---|---|
| **A: Verstehen + Fallen (gewählt)** | Training, „Warum?“, Reise, Serie, eigene Partien | trägt den USP, weniger Spielkram |
| B: Nur Fallen | reiner Fallen-Trainer | sehr schlicht, schnell durchgespielt |
| C: Reise-Spiel | Karte, Blitze, Skins | viel Grafikarbeit, nah an Pawneer |

## Was bleibt
- Heute: Begrüßung, Flamme (Tage-Serie), Serie ×N, ein großer Trainingsknopf, Tagesziel, „Dein Weg“, Grundlagen, Sicherungshinweis
- Training mit „Warum?“ und „Am Brett zeigen“, Reise
- Serienschutz samt Video-Platzhalter (möglicher späterer Werbeplatz)
- „Meine Partien“ (heute „Analyse“) samt „Meine Fehler“
- Einstellungen, Einstieg

## Was ausgeblendet wird
Rangliste und Liga, Shop, Skins, Geschenk, Sammelalbum, Blitze (Zähler und Blitzflug), Tagesaufgaben, Truhe, Wochenrückblick, Freunde herausfordern.

- **Ausblenden, nicht löschen:** ein zentraler Schalter; Code, Tests und gespeicherte Daten bleiben. Zurückholen heißt Schalter umlegen.
- Lernstände und Sicherungsdateien bleiben unverändert lesbar.
- Alte Links auf ausgeblendete Ansichten führen auf „Heute“.
- Die Seite „Fortschritt“ bleibt erreichbar, zeigt aber nur den Lernfortschritt.
- Blitze werden nicht mehr an die Rangliste gemeldet, solange sie ausgeblendet ist. Die Server-Daten bleiben.

## Menü
„Heute“, „Eröffnungen“, „Meine Partien“. Einstellungen als Zahnrad oben auf „Heute“.

## Effekte
Vorhanden sind bereits: Holzklang und Töne (`core/audio.ts`), Vibration auf Android (`core/haptics.ts`; das iPhone kann es im Web nicht), goldener Ring, Konfetti, Brettwackeln, Serien-Feier. Darauf aufbauen, nichts doppelt.

| Moment | Effekt | Stand |
|---|---|---|
| Zug | Figur gleitet und setzt weich auf, Holzklang | Klang vorhanden, Bewegung prüfen |
| Richtig | goldene Welle vom Zielfeld über das Brett | Ring ausbauen |
| **Falle schnappt zu** | Brett dunkelt ab, kurze Zeitlupe, gefangene Figur leuchtet, eigener Ton | neu, der Wiedererkennungsmoment |
| Runde fertig | Weg auf der Reise zeichnet sich zum nächsten Ort | neu; ersetzt den Konfetti-Regen |
| Serie | Flamme wächst sichtbar | neu |
| Überall | Knöpfe geben beim Drücken nach, weiche Ansichtswechsel | prüfen und vereinheitlichen |

Regeln: nur `transform` und `opacity`; keine Klicksperre, jeder Effekt ist sofort überspringbar; bei „weniger Bewegung“ nur Aufleuchten; Töne und Vibration folgen den Einstellungen; Farben nur aus `tokens.css`; hell und dunkel bei 390 px prüfen.

## Reihenfolge
1. Reduzieren (Schalter, Menü, Heute). Prüfen und Testern geben.
2. Falle-Moment.
3. Übrige Effekte.

## Fertig, wenn
- Kein sichtbarer Weg mehr zu den ausgeblendeten Funktionen führt
- Ein neuer Nutzer in der ersten Runde eine Falle erlebt (heute nicht geprüft)
- Unit- und e2e-Tests grün sind, Tests zu Ausgeblendetem laufen mit eingeschaltetem Schalter oder werden sichtbar übersprungen

## Offen für die Umsetzung
- Woran die App „Falle zugeschnappt“ erkennt (Kartentyp), ist im Code zu klären.
- Vor dem Umbau die uncommittete Arbeit in `app/src/core` sichern (stammt nicht aus diesem Entwurf).
