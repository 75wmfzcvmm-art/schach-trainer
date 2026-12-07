# Zug-Erklärungen, Varianten ansehen, Bewertungsbalken – Entwurf

Stand 7.12.2026 · Grundlage: Wunsch von Tobias im Chat (Screenshots vom iPhone), Entscheidung „Automatisch“.

## Warum

Die Karten sagen bisher nur, **welcher** Zug richtig ist, und am Ende einer Linie „Merke dir die Hauptlinie: …“. Tobias will verstehen, **was er wann macht**: „Ich ziehe den Bauern vor, wenn der Gegner den Läufer hierhin spielt“ – und **was er nicht machen darf**, weil sonst etwas blockiert wird. Außerdem will er jede Variante einer Eröffnung einmal in Ruhe mit Erklärungen durchgehen, und er will immer sehen, wie die Stellung steht (Bewertungsbalken wie in der Analyse).

## Ziele

1. **Erklärung zu jedem Zug** jeder Linie, automatisch vom Generator erzeugt:
   - eigener Zug als Antwort auf den Gegnerzug: „Auf 3…Lc5 antwortest du mit 4.c3: bereitet d4 vor.“
   - Gegnerzug mit seiner Absicht: „3…Lc5: Schwarz entwickelt den Läufer und zielt auf den schwachen Punkt f2.“
   - **Warnungen** an eigenen Zügen, was man hier nicht spielen sollte und warum: „Nicht 3.d3 – der Bauer stellt sich dem Läufer f1 in den Weg nach c4.“ / „Nicht 4.Sxe5? – dann kommt 4…Dg5! mit Doppelangriff …“
2. **Varianten ansehen** im Eröffnungsfenster: Liste aller Varianten der Eröffnung; ein Tipp öffnet eine Ansicht mit Brett, Bewertungsbalken, ◀ ▶ ⏮ ⏭, „Abspielen“ und der Erklärung des aktuellen Zugs (samt Warnungen).
3. **Im Training** zeigt Gambi bei Linien-Karten nach jedem eigenen Zug die Erklärung dieses Zugs.
4. **Bewertungsbalken** dauerhaft neben dem Brett im Training und in der Variantenansicht; Stockfish im Browser bewertet die gezeigte Stellung nach jedem Zug neu. Schalter „Bewertungsbalken“ in den Einstellungen (Standard an).

## Nicht-Ziele

- Keine handgeschriebenen Texte und keine Sprachaufnahmen für die Zug-Erklärungen (tausende Sätze); Gambi zeigt sie als Text.
- Keine Aussage, die der Generator nicht am Brett nachprüfen kann. Lieber ein kurzer Satz („entwickelt den Springer“) als eine erfundene Absicht. Was nicht sicher erkannt wird, bleibt weg.
- Kein neues Kartenformat: Die Erklärungen kommen in eine eigene Datei je Eröffnung, damit sie ohne die stundenlange Kartenerzeugung neu gebaut werden können.

## Rahmen

- Grundlage sind die Linien-Karten der Pakete (sie enthalten schon die häufigen Gegnerantworten bis Zug ~10) und die gespeicherten Abfragen von Lichess-Explorer und Stockfish (`.cache/`), damit kaum neue Abfragen nötig sind.
- Je Variante (Name aus der Lichess-Eröffnungsliste) wird die häufigste Linie als „die Variante“ gezeigt; die Häufigkeit ergibt sich aus den Explorer-Anteilen der Gegnerzüge.
- Neue Datei `app/public/notes/<slug>.json`: Varianten (Name + Züge) und Erklärungen je Stellung+Zug. Der Index bekommt je Eröffnung einen Prüfwert der Erklärungsdatei; die App speichert sie wie die Pakete im Gerät (offline nutzbar).
- Die Bewertung im Browser darf das Training nicht ausbremsen: kurze Rechenzeit, Ergebnisse je Stellung merken, eine laufende Bewertung wird bei Zugwechsel verworfen.
- Die 12 Eröffnungen ohne Karten bekommen ihre Erklärungen, sobald ihre Pakete fertig sind (gleicher Befehl).

## Lösungswege (entschieden)

| Teil | Gewählt | Warum, und was es nicht ist |
|---|---|---|
| Erklärtexte | Regeln mit python-chess, geordnet nach Wichtigkeit, höchstens zwei Gründe je Zug: Matt/Schach, Schlagen/Zurückschlagen, Angriff auf lohnende Figur, Decken einer angegriffenen Figur, Fesselung, Vorbereitung eines späteren Zugs der Linie (z. B. c3 → d4, nur wenn er in der Linie wirklich folgt), Entwicklung, Rochade, Zentrum, Feld wegnehmen („nimmt dem Läufer c8 das Feld g4“), schwacher Punkt f2/f7 | Tobias hat „Automatisch“ gewählt; jede Regel prüft am Brett nach, statt zu raten (Lehre aus 7.Sxf7) |
| Warnungen | an jedem eigenen Zug: häufige Alternativen der Spieler (Explorer) ansehen; Warnung nur mit nachprüfbarem Grund: (a) blockiert eine Figur, die in der Linie später genau diesen Weg nimmt, (b) Stockfish findet eine Widerlegung (Bewertungsverlust ≥ 0,6 Bauern) – Text wie bei „Falle vermeiden“ mit Motiv/Materialverlust | ohne Grund wäre die Warnung nutzlos; Schwelle verhindert Kleinkram |
| Variantenansicht | neues Fenster aus dem Eröffnungsfenster, gleiche Bedienelemente wie „So funktioniert sie“ | bekannte Bedienung, wenig Neues zu lernen |
| Bewertung | Stockfish im Browser (vorhanden, `core/engine.ts`), vorhandener `EvalBar` aus der Analyse | live statt vorberechnet: funktioniert auch nach falschen Zügen |

## Etappen

1. **Bewertungsbalken** im Training + Schalter in den Einstellungen.
2. **Erklär-Regeln** im Generator (Tests mit bekannten Stellungen: Italienisch c3→d4, Alapin, Fried Liver, Blockade d3 vor Lc4).
3. **Erklärungsdatei** je Eröffnung erzeugen (Befehl `notes`), Index-Prüfwert, für die 4 fertigen Eröffnungen erzeugen und stichprobenartig schachlich prüfen.
4. **Variantenansicht** im Eröffnungsfenster (mit Bewertungsbalken).
5. **Training:** Erklärung nach jedem eigenen Zug bei Linien-Karten.

Jede Etappe einzeln getestet (Unit + Ende-zu-Ende auf iPhone- und Android-Nachbildung) und mit Bildschirmfoto geprüft; hochgeladen wird erst nach Rückfrage.

## Dem Bauenden überlassen

Genaue Satzbausteine, Reihenfolge der Regeln im Detail, Rechenzeit der Bewertung, Anordnung des Balkens (links neben dem Brett), Gestaltung der Variantenliste, ob Gegnerzüge in der Variantenansicht automatisch weiterspielen.
