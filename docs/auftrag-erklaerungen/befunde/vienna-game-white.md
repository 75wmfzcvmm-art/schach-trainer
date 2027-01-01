# vienna-game-white
Karten: 91 · Einzelbefunde von Hand: 11 · Engine-Treffer: 1

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- fb53a8f32498 | 4.Sxe5 | falsch (mixup) | alt: „Steht die schwarze Dame auf f6 und der Springer noch auf b8, ist 4.Sd5 richtig; hier hat Schwarz danach mit 4…Sf6 das bessere Spiel.“ | neu: 4.Sd5? 4…Sf6 – dein Vorteil ist weg. | Beleg: Engine Tiefe 19: 4. Sd5 Sf6 5. Lc4 Sxe4 6. De2 Sf6 = +0.00; der Gegner steht nicht besser
- fb53a8f32498 | 4.Sxe5 | Zug nicht begründet (why) | alt: „4.Sxe5 opfert den Springer, denn nach 4…Sxe5 kommt 5.d4.“ | neu: 4.Sxe5! Nach 4…Sxe5 holt die Gabel 5.d4 die Figur zurück.
- e01e83c63b00 | 4.Sxe5 | Zug nicht begründet (why) | alt: „4.Sxe5 schlägt den Bauern e5, und nach 4…Sxe5 kommt 5.d4.“ | neu: 4.Sxe5! Nach 4…Sxe5 holt die Gabel 5.d4 die Figur zurück.
- 8bbe4cc273b8 | 4.Sxe5 | Zug nicht begründet (why) | alt: „4.Sxe5 opfert den Springer, denn nach 4…fxe5 kommt 5.Dh5+.“ | neu: 4.Sxe5! Nach 4…fxe5 gewinnt 5.Dh5+ das Material zurück.
- 323db67ce250 | 7.Dxg7 | Floskel (gain) | alt: „Du gewinnst Material.“ | neu: Du gewinnst einen Bauern und greifst den Turm h8 an.
- 99d62421a080 | 6.O-O | Sprache (threat) | alt: „Danach kommt 7.Sa4 und greift den Läufer c5 an.“ | neu: (Feld leeren – das ist dein eigener Plan, keine Drohung. Nach gain: Danach greift 7.Sa4 den Läufer c5 an.)
- 0062009f99b9 | 5.Dxg7 | Floskel (caution) | alt: „5.d4 sieht verlockend aus, doch dann kommt 5…Sxg4 und du verlierst Material.“ | neu: 5.d4? Dann nimmt 5…Sxg4 deine Dame.
- 943d6a64f16f | 4.Sxe5 | Zug nicht begründet (threat) | alt: „Danach drohst du 5.Lc4 und gewinnst eine Figur.“ | neu: (unsicher) Danach droht 5.Lc4 mit Angriff auf f7. | Beleg: unsicher: Tiefe 20 nach "Schwarz passt, 5.Lc4 d5" +4.58, aber kein erzwungener Figurengewinn in der Hauptvariante
- 8e2b03ab5312 | 4.Sxe5 | Zug nicht begründet (threat) | alt: „Danach drohst du 5.Lc4 und gewinnst eine Figur.“ | neu: (unsicher) Danach droht 5.Lc4 mit Angriff auf f7. | Beleg: unsicher: wie 943d6a64f16f
- d9cdb09fa87d | 5.Dxg4 | Zug nicht begründet (why) | alt: „5.Dxg4 schlägt den Springer g4 und greift den Bauern g7 an.“ | neu: 5.Dxg4 – der Springer ist ungedeckt, du gewinnst eine Figur. | Beleg: Hauptgrund steht erst im zweiten Klick
- a9e8ea48664e | 5.Dxg4 | Zug nicht begründet (why) | alt: „5.Dxg4 schlägt den Springer g4 und greift den Bauern g7 an.“ | neu: 5.Dxg4 – der Springer ist ungedeckt, du gewinnst eine Figur. | Beleg: Hauptgrund steht erst im zweiten Klick

## Engine-Treffer (Urteile und Züge)
- a0cd1f8c3a79 | 9.Se4 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 9.Se4 +0.56, besser 9.Sxd5 +1.17 | Nachprüfung: Tiefe 20: Kartenzug 9. Se4 O-O 10. d3 Le7 = +0.56, beste 9. Sxd5 Lxd5 10. d4 Lxf3 = +1.19

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 8 Karten (zu lang / zwei Gedanken)
IDs: fb53a8f32498, ab1800c24b34, 40f030517a5e, 66d98d4fab4b, 609443a89db9, 0ab809f0bfa9, 8e2b03ab5312, 8bbe4cc273b8
- Beispiel fb53a8f32498 (4.Sxe5): Steht die schwarze Dame auf f6 und der Springer noch auf b8, ist 4.Sd5 richtig; hier hat Schwarz danach mit 4…Sf6 das bessere Spiel.
- Beispiel ab1800c24b34 (5.Sge2): Steht der schwarze Springer schon auf g4 und der Bauer auf d7, ist 5.Dxg4 richtig; hier verlierst du damit nach 5…Lxg4 die Dame.
- Beispiel 40f030517a5e (5.Sd5): Steht der schwarze Springer auf f6 und die Dame noch auf d8, ist 5.Dxg7 richtig; hier verlierst du damit nach 5…Dxg7 die Dame.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 41 Karten (Alternative fehlt)
IDs: ffbbf57f6d59, 4da88a98956c, e83ec6346aa6, 8a9670db1dcc, a9e8ea48664e, 2204fd3a29d5, 752b8f02eb8b, 6ca28138012a, 5e172f1012b8, b787f9dc5361, c2d0b9248414, 5f061f8aea52, 9a9ab7473171, 7e7055f1eb9b, 76ea9048b00b, 64aa79fbf7ab, 64a8409241c5, 9cc1e1fd2f19, a556044e878f, 452e71e5257a, 03a83f02a9bf, 9a87be785e9b, 3a12e8767782, 359a5131ec2e, 98325d918f0e, b3cc9c12d872, 5c01b3ce122b, 4b3bcf893db5, a950191b8bbc, 41f360370075, e01e83c63b00, 7250c92031a6, 99d62421a080, a48e96703203, 9ee7195b4f97, 6cdb19f76ac3, 28c589b36834, c3bfc8ae3c44, 99e67b652ea2, b2c17cfd327b, 6506b27bdbc7
- Beispiel ffbbf57f6d59 (4.Sd5): Nach 3…d6 spielst du dagegen 4.d4.
- Beispiel 4da88a98956c (4.d3): Den Zug 4.d3 spielst du auch nach 3…Le6.
- Beispiel e83ec6346aa6 (4.d3): Den Zug 4.d3 spielst du auch nach 3…c6.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 1 Karten (Sprache)
IDs: 8a9670db1dcc
- Beispiel 8a9670db1dcc (5.Sge2): Gegen 4…0-0 entwickelt 5.Sge2 den Springer und macht den Weg für die kurze Rochade frei.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 1 Karten (Floskel)
IDs: 5c01b3ce122b
- Beispiel 5c01b3ce122b (6.Lxf4): 6.Lxf4 entwickelt den Läufer und schlägt zurück, sonst fehlt dir ein Bauer.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 7 Karten (Zug nicht begründet)
IDs: 15111345643c, 51d5b2a9a8b2, d9cdb09fa87d, 19f0b06245fc, 330dba25426a, 43028039a54a, 06a8e593668a
- Beispiel 15111345643c (4.Sd5): 4.Lc4 sieht verlockend aus, doch nach 4…Se7 ist dein Vorteil deutlich kleiner.
- Beispiel 51d5b2a9a8b2 (4.d4): 4.Lc4 sieht verlockend aus, doch nach 4…Lb4 ist dein Vorteil deutlich kleiner.
- Beispiel d9cdb09fa87d (5.Dxg4): 5.Sh3 sieht verlockend aus, doch nach 5…Sf6 ist dein Vorteil weg.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### „Was droht“ zeigt die eigene Drohung — 9 Karten (Sprache)
IDs: 62408c388592, a0cd1f8c3a79, 609443a89db9, 39b762b263a8, a191362e6b54, 943d6a64f16f, 76ea9048b00b, 99d62421a080, 8e2b03ab5312
- Beispiel 62408c388592 (5.Lg2): Du drohst 6.Lxd5 und gewinnst eine Figur.
- Beispiel a0cd1f8c3a79 (6.Sf3): Danach drohst du 7.Sxe5 und gewinnst einen Bauern.
- Beispiel 609443a89db9 (6.Sf3): Danach drohst du 7.fxe5 und gewinnst zwei Bauern.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### „gewinnst Material“ / „bald matt“ — 3 Karten (Floskel)
IDs: 323db67ce250, 0ab809f0bfa9, 9f711d8f303d
- Beispiel 323db67ce250 (7.Dxg7): Du gewinnst Material. 7.Sh3 sieht verlockend aus, doch dann kommt 7…Lxg4+ und du wirst bald matt gesetzt.
- Beispiel 0ab809f0bfa9 (6.Sf3): Schwarz droht sonst 6…Lxd1 und gewinnt Material.
- Beispiel 9f711d8f303d (7.Dxg7): Du gewinnst Material.
- Vorschlag: Konkret: welche Figur, mit welchem Zug.
Ausformuliert (alt → neu):
- d5a2163575ca (italian-game-white, 5.Sh4) | alt: „Du drohst 6.Dh5+ und setzt bald matt.“ | neu: „Du drohst 6.Dh5+ mit Mattangriff.“
- 8205e2b074e7 (caro-kann-defense-advance-variation-white, 10.b4) | alt: „Schwarz droht sonst 10…Lxe3 und gewinnt Material.“ | neu: „Sonst nimmt 10…Lxe3 deinen Läufer.“
- 9c4d5929b012 (italian-game-black, 10…Se7) | alt: „Sonst droht 11.dxc6, und Weiß gewinnt Material.“ | neu: „Sonst nimmt 11.dxc6 deinen Springer.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 28 Karten (Alternative fehlt)
IDs: b22e5ef158d7, 48f1a8e6dd9c, d294b85b6552, 8c02b96acdbc, 4a6aa2a50314, 078642037eb0, 87cf14cba68d, 4da88a98956c, 8a9670db1dcc, 2204fd3a29d5, 752b8f02eb8b, 6ca28138012a, 5e172f1012b8, c2d0b9248414, 5f061f8aea52, 9a9ab7473171, 64aa79fbf7ab, 64a8409241c5, 452e71e5257a, 359a5131ec2e, 98325d918f0e, 7250c92031a6, 99d62421a080, a48e96703203, 9ee7195b4f97, 28c589b36834, 99e67b652ea2, b2c17cfd327b
- Beispiel b22e5ef158d7 (4.Lg2): 4.Sge2 (24 %) +0.20 (Kartenzug +0.25)
- Beispiel 48f1a8e6dd9c (4.d3): 4.Sf3 (30 %) -0.06 (Kartenzug +0.01)
- Beispiel d294b85b6552 (4.Dg4): 4.Sf3 (22 %) +0.16, 4.d3 (28 %) +0.16 (Kartenzug +0.20)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 14 Karten (Alternative fehlt)
IDs: 92da690d9d20, bd5a85d4f5e5, 15111345643c, 51d5b2a9a8b2, 2e3996993a51, 943d6a64f16f, ffbbf57f6d59, a9e8ea48664e, 9cc1e1fd2f19, 03a83f02a9bf, 3a12e8767782, 8e2b03ab5312, 0fc9148f9c30, 1c02b832309a
- Beispiel 92da690d9d20 (4.exd5): 4.Lg2 (37 % spielen das) -1.24 (Kartenzug +0.08)
- Beispiel bd5a85d4f5e5 (4.d4): 4.Lc4 (40 % spielen das) +1.38, 4.d3 (20 % spielen das) +1.09 (Kartenzug +2.79)
- Beispiel 15111345643c (4.Sd5): 4.d3 (17 % spielen das) +0.64 (Kartenzug +3.11)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 51 Karten (Alternative fehlt)
IDs: caad11d32e15, b22e5ef158d7, 48f1a8e6dd9c, d294b85b6552, 8c02b96acdbc, 078642037eb0, b94e601aaf70, 92da690d9d20, 87cf14cba68d, b7d92ac87719, ad35213b6bbf, 943d6a64f16f, ffbbf57f6d59, 4da88a98956c, e83ec6346aa6, 8a9670db1dcc, a9e8ea48664e, 2204fd3a29d5, 752b8f02eb8b, 6ca28138012a, 5e172f1012b8, c2d0b9248414, 5f061f8aea52, 9a9ab7473171, 7e7055f1eb9b, 64aa79fbf7ab, 9cc1e1fd2f19, a556044e878f, 452e71e5257a, 03a83f02a9bf, 9a87be785e9b, 3a12e8767782, 359a5131ec2e, 98325d918f0e, b3cc9c12d872, 5c01b3ce122b, 4b3bcf893db5, a950191b8bbc, 41f360370075, e01e83c63b00, 7250c92031a6, 99d62421a080, a48e96703203, 9ee7195b4f97, 6cdb19f76ac3, 28c589b36834, c3bfc8ae3c44, 99e67b652ea2, b2c17cfd327b, 6506b27bdbc7, 1c02b832309a
- Beispiel caad11d32e15 (4.Lg2): 4.Lg2 stellt den Läufer auf die lange Diagonale und deckt e4.
- Beispiel b22e5ef158d7 (4.Lg2): 4.Lg2 deckt e4 auch dann, wenn Schwarz deinen Springer c3 abtauscht.
- Beispiel 48f1a8e6dd9c (4.d3): 4.d3 deckt e4 und macht dem Läufer c1 den Weg frei.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
