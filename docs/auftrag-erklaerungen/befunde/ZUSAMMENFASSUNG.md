# Prüfung der Erklärungstexte – Zusammenfassung

## Was geprüft wurde
- **Gelesen:** alle 1.476 Karten in 16 Eröffnungen (verdichtete Lesefassung: Züge, why, gain, Was droht, Vorsicht, Merksatz, Nicht verwechseln, Auch gut).
- **Maschinell:** Textmuster über alle Karten; Stockfish Tiefe 13 für jeden eigenen Zug aller Karten; Urteile, schwache Züge und „Auch gut“ mit Tiefe 20 nachgeprüft; 32 „Nicht verwechseln“-Behauptungen der Art „Spielst du das hier, …“ mit Tiefe 19 (6 davon nicht prüfbar); Angriffs-/Deckungs-Aussagen in `why` am Brett (keine Fehler gefunden); Materialversprechen mit Tiefe 17–22.
- **Nicht geprüft:** Behauptungen in Merksätzen (tip), die Begründungen in „Auch gut“, die übrigen „Nicht verwechseln“-Sätze; Texte im Bereich Eröffnungen/Varianten (`app/public/notes`), Engine-Sätze „In dieser Stellung“, „Der Plan“, Mittelspiel; die App nicht im Lauf bedient (nur Quelltext gelesen). Angriffs-/Deckungs-Aussagen außerhalb von `why` nicht maschinell geprüft.
- Handbefunde sind die Fälle, die beim Lesen auffielen – keine vollständige Liste. Die Zählungen der Muster stammen aus Textsuche und können einzelne Fehltreffer enthalten.

## Ergebnis in Kürze
- **1215 von 1.476 Karten** haben mindestens einen Mangel (ohne die „dagegen“-Hinweise).
- **Sachlich falsch: 17 Karten.** In `why` stimmen die Figurenbezüge am Brett; falsch sind vor allem Urteile.
- **Größtes Problem: Die Frage „Warum nicht ein anderer Zug?“ bleibt offen** – bei 946 Karten (Obergrenze, Engine Tiefe 13).
- Die Länge ist kein Problem: nur 1 `why` ab 120 Zeichen, kein Merksatz über 90.

## Zahlen je Art
| Art | Anzahl |
|---|---|
| Falsch (Karten) | 17 |
| Materialversprechen in der Engine-Fortsetzung nicht erreicht (unbestätigt) | 9 |
| Alternative fehlt: zum erklärten Zug wird gar kein anderer genannt | 761 |
| Alternative fehlt: gleich guter, beliebter Zug (≤0,30, ≥10 %) nirgends erwähnt | 478 |
| Alternative fehlt: beliebter Fehlzug (≥15 %, ≥1,00 schlechter) nicht erklärt | 178 |
| „Vorsicht“ nur Urteil, kein Grund | 147 |
| why beschreibt nur (entwickelt/kontrolliert/besetzt) | 84 |
| Schachtelsatz „Auf/Gegen X …, das …“ | 198 |
| why mit angehängtem „nach(dem) …“ | 44 |
| „Sonst fehlt dir …“ | 38 |
| „Was droht“ zeigt die eigene Drohung | 55 |
| „Nicht verwechseln“ als Stellungsvergleich | 94 |
| „Nicht verwechseln“ handelt nur vom anderen Gegnerzug (Hinweis) | 604 |
| Kartenzug über 0,50 schlechter als der beste, ohne Hinweis (Treffer) | 20 |
| „Auch gut“ sagt „gleich gut“, ist es nicht (Tiefe 20) | 1 |
| Handbefunde: nicht begründet / Sprache / Floskel / zu lang / Alternative | 29 / 24 / 8 / 3 / 2 |

Eine Karte kann mehrfach zählen.

## Je Eröffnung
| Eröffnung | Karten | mit Mangel | falsch | gar keine Alternative | Fehlzug fehlt | Floskel | Urteil ohne Grund | Handbefunde |
|---|---|---|---|---|---|---|---|---|
| caro-kann-defense-advance-variation-white | 128 | 103 | 3 | 49 | 19 | 9 | 25 | 8 |
| caro-kann-defense-black | 73 | 60 | 0 | 49 | 1 | 6 | 2 | 0 |
| french-defense-advance-variation-white | 81 | 68 | 1 | 39 | 9 | 8 | 15 | 22 |
| french-defense-black | 75 | 65 | 0 | 49 | 5 | 2 | 4 | 1 |
| italian-game-black | 126 | 100 | 1 | 60 | 14 | 1 | 16 | 2 |
| italian-game-white | 137 | 107 | 5 | 51 | 17 | 1 | 34 | 18 |
| kings-indian-defense-black | 69 | 52 | 1 | 26 | 3 | 7 | 4 | 3 |
| london-system-white | 61 | 58 | 1 | 45 | 2 | 11 | 1 | 4 |
| queens-gambit-declined-black | 54 | 50 | 0 | 42 | 4 | 1 | 1 | 1 |
| queens-gambit-white | 106 | 82 | 1 | 57 | 13 | 6 | 0 | 5 |
| scandinavian-defense-black | 72 | 62 | 1 | 46 | 8 | 14 | 4 | 2 |
| scotch-game-white | 119 | 74 | 0 | 43 | 30 | 2 | 0 | 2 |
| sicilian-defense-alapin-variation-white | 114 | 104 | 1 | 56 | 21 | 2 | 21 | 5 |
| sicilian-defense-black | 71 | 65 | 0 | 43 | 6 | 9 | 3 | 3 |
| slav-defense-black | 99 | 86 | 1 | 55 | 12 | 5 | 10 | 6 |
| vienna-game-white | 91 | 79 | 1 | 51 | 14 | 0 | 7 | 11 |

## Lücke bei Karten mit mehreren Zügen
- In den Lösungen stehen 7.503 eigene Züge; ein **eigenes** `why` hat je Karte nur einer → 6.027 ohne eigenes `why` in dieser Karte (manche werden in gain/threat kurz erwähnt).
- Ohne Doppelte: 2.536 verschiedene Züge (Stellung + Zug). Für 1.522 davon hat **keine** Karte des Pakets ein `why`; 1.336 davon sind Fortsetzungszüge nach dem erklärten Zug.
- Von diesen 1.522 werden 360 in gain/threat/caution wenigstens genannt; für 468 gibt es einen Text in `app/public/notes` (erscheint nicht unter „Warum?“; beide Gruppen können sich überschneiden).

## Die 10 wichtigsten Fehler
1. **Keine Alternative** zum erklärten Zug: 761 Karten (reine Rückschläge ohne andere Wahl sind nicht mitgezählt).
2. **Beliebte Fehlzüge** bleiben unerklärt: 178 Karten. Beispiel 96fd438acfc3: 35 % spielen 7.Sxe5 statt 7.Lxf7+ – kein Wort dazu.
3. **Falsche Urteile:** 11 Vorsicht-Texte und 4 „Nicht verwechseln“-Sätze sagen „… hat das bessere Spiel“, obwohl die Stellung etwa ausgeglichen ist (b48e195177d8, a1861809ec22, ef749e5c0ee0, 0b6d4cf0246d, fb53a8f32498).
4. **Der Hauptgrund fehlt beim ersten Blick:** Figur wird gewonnen, `why` spricht von anderem (9f2a900f42d2, 3a8f3537870c, 9ee1833f7743, ee61ca049138, 27e1af3c0436, 2757fe9051ec, bb3f2bb15ff1, d9cdb09fa87d, a9e8ea48664e).
5. **why erklärt einen späteren Zug** („Im 8. Zug …“), Pfeil passt nicht: 19f16be94bb1, a9d08d3e9d01, f8cf524ee8ad.
6. **Begründungen ohne Sinn** („…, nachdem/obwohl Schwarz …“): 3ef59f6865d4, 2d1648186f0a, 464a2e108082, 372bacb04844, 9e8fa996161f, 09f934402d27, 0bcdb7eb2401; Muster insgesamt 44.
7. **„Was droht“ zeigt die eigene Drohung:** 55 Karten.
8. **Falscher Grund oder falscher Text:** c9d25b8fa936 (Fesselung statt Bauernverlust), 96f86f74bc13 („dagegen“ nennt denselben Zug), 040ae725d2af („ins Schach ziehen“).
9. **„Nicht verwechseln“ unlesbar** (Stellung mit zwei „statt“ vergleichen): 94 Karten.
10. **Schwächerer Zug ohne Hinweis:** z. B. f63068bc9521 (6…e5 −0,54, 6…Sg4 +0,57), 3…Lf5 in fünf Skandinavisch-Karten (−0,60, 3…cxd4 +0,32). Mit dem Repertoire abstimmen.

**Unbestätigt** (9 Karten): Das versprochene Material erscheint in der Engine-Fortsetzung nicht, die Stellung ist aber gut (c140a150150a, cea3ae628c26, 4784d99f6a5d, e84461802710, bf3c58c92176, cc6dd441a9d8, 900a13c0f371, 96c8549348d3, e22c49a6aec7). Unsicher bleibt auch das „gewinnst eine Figur“ mit 5.Lc4 (943d6a64f16f, 8e2b03ab5312).

## 5 Vorher/Nachher
**1. 96fd438acfc3 (7.Lxf7+)**
- Vorher: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“
- Nachher: „7.Lxf7+! Erst Schach, dann fällt auch e5.“
- Und sonst? „7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“

**2. 9f2a900f42d2 (5.Sxe5)**
- Vorher: „Auf 4…Sxe5 schlägst du mit 5.Sxe5 zurück und zielst auf den schwachen Punkt f7.“
- Nachher: „5.Sxe5 – du hast eine Figur mehr.“
- Nächster Schritt: „Nichts kann auf e5 zurückschlagen.“
- Und sonst? „5.Lc4? 5…Sxc4 – dein Läufer ist weg.“

**3. 55a7c4024539 (6…Sxe4)**
- Vorher (Vorsicht): „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“
- Nachher: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“

**4. 23626264d536 (7.Dh5)**
- Vorher: „7.Dh5! Dame und Springer g5 greifen f7 an, und dort verteidigt nur der König.“
- Nachher: „7.Dh5! Doppelt auf f7 – nur der König deckt.“
- Und sonst? „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“

**5. 2d1648186f0a (7.Sa3)**
- Vorher: „7.Sa3 entwickelt den Springer, nachdem 6…Sge7 den Bauern d5 zusätzlich deckt.“
- Nachher: „7.Sa3! Der Springer will nach c2.“
- Nächster Schritt: „Dort deckt er d4.“
- Und sonst? „7.Sc3 oder 7.Lb5 gehen auch.“

## Empfehlung: Aufbau
1. **Satz (why, Ziel ≤ 80, höchstens 120 Zeichen):** Zug + ein Grund. Gewinnt der Zug Material oder wehrt er eine Drohung ab, ist genau das der Grund.
2. **Klick „Und sonst?“** – Pflicht bei jeder Karte: „X geht auch.“ oder „X? Dann Y – Folge.“ Auswahl: der beliebteste andere Zug; ist er gut, ehrlich sagen.
3. **Weitere Klicks** (nur wenn nötig): Drohung des Gegners → was es später bringt → Merksatz.
4. **Fortsetzungszüge:** je eigenem Zug ein kurzer Satz, sonst dort „nur mitspielen“ kennzeichnen.

## Regeln für die Texte
- Ein Satz, ein Gedanke; kein „nachdem/obwohl“-Anhang, kein „Auf X antwortest du mit Y, das …“.
- Verboten ohne Zweck: „entwickelt“, „kontrolliert“, „besetzt das Zentrum“, „sonst fehlt dir …“.
- Kein Urteil ohne konkrete Zugfolge. „Besser für den Gegner“ erst ab etwa −0,8, sonst „dein Vorteil ist weg“.
- „Was droht“ nur für den Gegner; eigene Drohung unter „Das bringt“.
- „Nicht verwechseln“ nur mit einem Satz oder streichen.
- Prüfregel im Generator: jede Karte braucht eine Alternative zum erklärten Zug; Urteilswörter gegen die Engine prüfen.

## App (aus dem Quelltext)
- „Alles lesen“ (WhySheet) zeigt alle Teile auf einmal – widerspricht „nur durch nächsten Schritt erweitern“.
- „Nicht verwechseln“ kommt im Durchgang am Brett nicht vor.

Drei ausformulierte Beispiele je Massenmangel stehen in jeder Befunddatei unter dem Muster.

Details je Karte: `befunde/<eroeffnung>.md`, alle Treffer maschinenlesbar in `../findings.jsonl`.
