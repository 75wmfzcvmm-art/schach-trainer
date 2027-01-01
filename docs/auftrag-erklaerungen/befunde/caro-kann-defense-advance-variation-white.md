# caro-kann-defense-advance-variation-white
Karten: 128 · Einzelbefunde von Hand: 8 · Engine-Treffer: 2

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- 6096db4da2ab | 9.b4 | falsch (caution) | alt: „9.Lxc5 sieht verlockend aus, aber dann hat nach 9…Dxc5 Schwarz das bessere Spiel.“ | neu: 9.Lxc5? 9…Dxc5 – dein Vorteil ist weg. | Beleg: Engine Tiefe 20: 9. Lxc5 Dxc5 10. O-O Sge7 11. b4 Db6 12. Te1 = -0.22; der Gegner steht nicht besser
- 205add82c920 | 7.dxc5 | falsch (mixup) | alt: „Steht die schwarze Dame auf b6 statt auf d8 und der schwarze Springer auf b8 statt auf c6, ist 7.Sc3 richtig. Spielst du das hier, dann hat nach 7…Lg4 Schwarz das bessere Spiel.“ | neu: 7.Sc3? 7…Le4 – dein Vorteil ist weg. | Beleg: Engine Tiefe 19: 7. Sc3 Le4 8. dxc5 Lxf3 9. Lxf3 Sge7 = -0.17; der Gegner steht nicht besser
- 7dda9e5e2e3f | 7.Sc3 | falsch (mixup) | alt: „Steht der schwarze Springer auf c6 statt auf b8 und die schwarze Dame auf d8 statt auf b6, ist 7.dxc5 richtig. Spielst du das hier, dann hat nach 7…Lxc5 Schwarz das bessere Spiel.“ | neu: 7.dxc5? 7…Lxc5 – dein Vorteil ist weg. | Beleg: Engine Tiefe 19: 7. dxc5 Lxc5 8. Lxc5 Dxc5 9. Dd4 Da5+ = -0.18; der Gegner steht nicht besser
- 80ca1eb9afea | 6.Lxg6+ | Sprache (why) | alt: „6.Lxg6+ schlägt den Bauern g6 und zielt auf h7 vor dem schwarzen Königsflügel.“ | neu: 6.Lxg6+! Nimmt 6…hxg6, holt die Dame den Turm h8.
- 5224e05b1b74 | 8.Lxc5 | Sprache (mixup) | alt: „Steht dein Bauer auf c3 statt auf c2 und die schwarze Dame auf a5 statt auf d8, ist 9.b4 richtig. Spielst du das hier, dann kommt 8…Lxe3! und du verlierst einen Bauern.“ | neu: (streichen: Stellungsvergleich ist für Anfänger nicht lesbar)
- 14c2afe3a3d0 | 5.Dh5+ | zu lang / zwei Gedanken (mixup) | alt: „Steht deine Dame auf h5 statt auf d1 und der schwarze König auf d7 statt auf e8, ist 6.Sf3 richtig. Spielst du das hier, dann kommt 5…e4! mit Doppelangriff auf den Läufer d3 und den Springer f3.“ | neu: Nicht 6.Sf3 zuerst: dann greift 5…e4 zwei Figuren an.
- d0dc91f13256 | 5.Sf3 | Zug nicht begründet (why) | alt: „5.Sf3 entwickelt den Springer und deckt e5.“ | neu: 5.Sf3 deckt e5. Auch stark: 5.b4 hält den Mehrbauern c5. | Beleg: 5.b4 +154, 5.Sf3 +149
- 1d38c50b4bea | 8.Sxd4 | Alternative fehlt (why) | alt: „8.Sxd4! Schlag mit dem Springer zurück: Von d4 aus greift er den Läufer f5 an.“ | neu: 8.Sxd4 greift den Läufer f5 an. Auch gut: 8.cxd5. | Beleg: Sxd4 +284, cxd5 +265

## Engine-Treffer (Urteile und Züge)
- 6096db4da2ab | 9.b4 | Urteil in „Vorsicht“ passt nicht zur Engine | 9.Lxc5 sieht verlockend aus, aber dann hat nach 9…Dxc5 Schwarz das bessere Spiel. — „das bessere Spiel“ für den Gegner passt nicht: 9.Lxc5 -0.08, Kartenzug +4.83 (beste 9.b4 +4.83) | Nachprüfung: Tiefe 20: Kartenzug 9. b4 Lxb4 10. cxb4 Dxb4+ = +4.99, beste 9. b4 Lxb4 10. cxb4 Dxb4+ = +4.92 | genannter Zug 9. Lxc5 Dxc5 10. O-O Sge7 11. b4 Db6 12. Te1 = -22
- b67c2807e252 | 10.Lg5 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 10.Lg5 +0.32, besser 10.Sh4 +0.98 (der erklärte Zug) | Nachprüfung: Tiefe 20: Kartenzug 10. Lg5 h6 11. Lh4 Sd7 = +0.18, beste 10. Sh4 Sd7 11. Kh1 f6 = +1.02

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 11 Karten (zu lang / zwei Gedanken)
IDs: 14c2afe3a3d0, 5224e05b1b74, 18cd1beea1ec, 6457f3ecea38, a049ba81dfb1, 205add82c920, d1ed176a2b97, 6833e7f8dd28, 4263026b1ed5, 7dda9e5e2e3f, be664a95b046
- Beispiel 14c2afe3a3d0 (5.Dh5+): Steht deine Dame auf h5 statt auf d1 und der schwarze König auf d7 statt auf e8, ist 6.Sf3 richtig. Spielst du das hier, dann kommt 5…e4! mit Doppelangriff auf den Läufer d3 und den Springer f3.
- Beispiel 5224e05b1b74 (8.Lxc5): Steht dein Bauer auf c3 statt auf c2 und die schwarze Dame auf a5 statt auf d8, ist 9.b4 richtig. Spielst du das hier, dann kommt 8…Lxe3! und du verlierst einen Bauern.
- Beispiel 18cd1beea1ec (6.Lb5): Steht die schwarze Dame auf a5 statt auf d8 und dein Läufer auf b5 statt auf f1, ist 7.Sc3 richtig. Spielst du das hier, dann ist dein Vorteil nach 6…e6 deutlich kleiner.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 44 Karten (Alternative fehlt)
IDs: 52f179ee6657, 3a414a8a4566, 3e2b31ae5a2f, 4fbb135a070f, 1f1f1509b7dd, 9c69f5badf9a, 70d328a173ac, a36c4211b315, 205b7ceadb79, 434f7d734be3, 87339ccb1eab, 91642c72bbfa, 813c25d85a3a, f43fd91ddfa1, c2d20584c9d9, b4487aeddbde, 57dff298b295, e711f7d91f25, 4f561bd03cc2, 3010231e4ef3, 89033d654f7e, 8671204464e9, 24ecadd8dc59, f807c163eb57, ce079d25df3f, f723440e893b, 3294ea6a0e58, b5976d9f7202, 277bacf7a7b8, 1a3ac6153bcd, 8b199b56eeda, 70247ae88ede, 54f3faf55eb3, d8b0ebc5f39b, 72a2fdaba8c9, 8a749d41041a, b3c3e01de81a, 1e447c6a560f, b67c2807e252, 0a8bf8660eaa, 80261a91a3d0, 63f31eb087c3, d42e1bff66ba, 27565b0e32ef
- Beispiel 52f179ee6657 (5.Ld3): Nach 4…c5 spielst du dagegen 5.c3.
- Beispiel 3a414a8a4566 (5.Ld3): Nach 4…c5 spielst du dagegen 5.c3.
- Beispiel 3e2b31ae5a2f (5.Ld3): Nach 4…c5 spielst du dagegen 5.c3.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 21 Karten (Sprache)
IDs: 52f179ee6657, 3a414a8a4566, 3e2b31ae5a2f, 4fbb135a070f, 9c69f5badf9a, 70d328a173ac, 205b7ceadb79, 434f7d734be3, 87339ccb1eab, 91642c72bbfa, 813c25d85a3a, c2d20584c9d9, e711f7d91f25, 4f561bd03cc2, 8671204464e9, f807c163eb57, ce079d25df3f, b5976d9f7202, 72a2fdaba8c9, 1e447c6a560f, b67c2807e252
- Beispiel 52f179ee6657 (5.Ld3): Gegen 4…Sd7 spielst du 5.Ld3: Der Zug entwickelt den Läufer und macht den Weg für die kurze Rochade frei.
- Beispiel 3a414a8a4566 (5.Ld3): Gegen 4…f6 spielst du 5.Ld3: Der Zug entwickelt den Läufer und macht den Weg für die kurze Rochade frei.
- Beispiel 3e2b31ae5a2f (5.Ld3): Gegen 4…Se7 spielst du 5.Ld3: Der Zug entwickelt den Läufer und macht den Weg für die kurze Rochade frei.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 4 Karten (Floskel)
IDs: 1f1f1509b7dd, 8b199b56eeda, 63f31eb087c3, d42e1bff66ba
- Beispiel 1f1f1509b7dd (6.cxd4): Gegen 5…cxd4 spielst du 6.cxd4: Der Zug besetzt das Zentrum und schlägt zurück, sonst fehlt dir ein Bauer.
- Beispiel 8b199b56eeda (8.Sxd4): Gegen 7…cxd4 spielst du 8.Sxd4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.
- Beispiel 63f31eb087c3 (10.cxb4): Gegen 9…Sxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 25 Karten (Zug nicht begründet)
IDs: d8145fca70ba, 077d12d323c4, a3039a52656e, e136149789f2, f51737160153, 80ca1eb9afea, 01651f75f1ae, 47ea7ab6646a, 1d38c50b4bea, eaf9fd85504b, 03e1dd1b4611, 6096db4da2ab, abf20eaa7b2b, a84e89b508cb, 44c0d6e7167d, b1a94c2c2534, 26e9ed78c033, b5fc0c99e842, 378538a6e860, e5c50e83b71c, bd4d6951ab19, cadd1106f9a8, fa619194f0bb, f5fb762489cc, 25ea0446bdb3
- Beispiel d8145fca70ba (6.Lb5+): 6.Sc3 sieht verlockend aus, aber dann ist nach 6…Lxc5 dein Vorteil weg.
- Beispiel 077d12d323c4 (6.Lb5): 6.Lf4 sieht verlockend aus, aber dann ist nach 6…e6 dein Vorteil weg.
- Beispiel a3039a52656e (6.Sf3): 6.g4 sieht verlockend aus, aber dann hat nach 6…Ld7 Schwarz das bessere Spiel.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### „Was droht“ zeigt die eigene Drohung — 4 Karten (Sprache)
IDs: 1d38c50b4bea, 9d64ddb717aa, 476cce0a4092, a59ff9a85198
- Beispiel 1d38c50b4bea (8.Sxd4): Danach drohst du 9.cxd5 und gewinnst einen Bauern.
- Beispiel 9d64ddb717aa (9.cxd5): Danach drohst du 10.Lb5+ und gewinnst einen Bauern.
- Beispiel 476cce0a4092 (11.Ld2): Danach drohst du 12.Lxb4 und gewinnst Material.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 9 Karten (Floskel)
IDs: b7132a5462a3, 70d328a173ac, 205b7ceadb79, 87339ccb1eab, 91642c72bbfa, 4f561bd03cc2, b5976d9f7202, 7dda9e5e2e3f, 6a47da298dbb
- Beispiel b7132a5462a3 (10.Sbd2): 10.Sbd2 entwickelt den Springer und kontrolliert e4.
- Beispiel 70d328a173ac (7.Sbd2): Gegen 6…Se7 spielst du 7.Sbd2: Der Zug entwickelt den Springer und kontrolliert e4.
- Beispiel 205b7ceadb79 (7.Sbd2): Gegen 6…Sd7 spielst du 7.Sbd2: Der Zug entwickelt den Springer und kontrolliert e4.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### „gewinnst Material“ / „bald matt“ — 2 Karten (Floskel)
IDs: 378538a6e860, 8205e2b074e7
- Beispiel 378538a6e860 (10.b4): Schwarz droht sonst 10…Lxe3 und gewinnt Material.
- Beispiel 8205e2b074e7 (10.b4): Schwarz droht sonst 10…Lxe3 und gewinnt Material.
- Vorschlag: Konkret: welche Figur, mit welchem Zug.
Ausformuliert (alt → neu):
- d5a2163575ca (italian-game-white, 5.Sh4) | alt: „Du drohst 6.Dh5+ und setzt bald matt.“ | neu: „Du drohst 6.Dh5+ mit Mattangriff.“
- 8205e2b074e7 (caro-kann-defense-advance-variation-white, 10.b4) | alt: „Schwarz droht sonst 10…Lxe3 und gewinnt Material.“ | neu: „Sonst nimmt 10…Lxe3 deinen Läufer.“
- 9c4d5929b012 (italian-game-black, 10…Se7) | alt: „Sonst droht 11.dxc6, und Weiß gewinnt Material.“ | neu: „Sonst nimmt 11.dxc6 deinen Springer.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 28 Karten (Alternative fehlt)
IDs: 0ed61df4c822, 597a3a206d17, 1d38c50b4bea, 734354ceddd6, 52f179ee6657, 3e2b31ae5a2f, 70d328a173ac, 205b7ceadb79, 434f7d734be3, 87339ccb1eab, 91642c72bbfa, f43fd91ddfa1, 57dff298b295, e711f7d91f25, 89033d654f7e, f807c163eb57, ce079d25df3f, f723440e893b, b5976d9f7202, 277bacf7a7b8, 8b199b56eeda, 54f3faf55eb3, d8b0ebc5f39b, 72a2fdaba8c9, 1e447c6a560f, 949262b4993d, b67c2807e252, 5e234d8b2edb
- Beispiel 0ed61df4c822 (5.Lb5): 5.f4 (14 %) +0.66, 5.Sf3 (41 %) +0.46 (Kartenzug +0.30)
- Beispiel 597a3a206d17 (5.a3): 5.Sf3 (20 %) +0.26, 5.Le3 (26 %) +0.24 (Kartenzug +0.28)
- Beispiel 1d38c50b4bea (8.Sxd4): 8.cxd5 (36 %) +2.65 (Kartenzug +2.84)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 19 Karten (Alternative fehlt)
IDs: 14c2afe3a3d0, 077d12d323c4, 3ba4ba1ca903, 945564c12ab2, a3ea55b458ad, cedb58508784, df6b796e6a05, 11c70e27a4fe, 18cd1beea1ec, 6833e7f8dd28, deb6958155b0, 75250b296a7d, 1a3ac6153bcd, 70247ae88ede, d8b0ebc5f39b, 8a749d41041a, b3c3e01de81a, 65fdef12b01c, f5fb762489cc
- Beispiel 14c2afe3a3d0 (5.Dh5+): 5.dxe5 (37 % spielen das) +0.79 (Kartenzug +3.82)
- Beispiel 077d12d323c4 (6.Lb5): 6.Ld3 (16 % spielen das) +0.74 (Kartenzug +1.91)
- Beispiel 3ba4ba1ca903 (6.Sf3): 6.Lf5+ (19 % spielen das) +0.70 (Kartenzug +3.93)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 49 Karten (Alternative fehlt)
IDs: d0dc91f13256, 5b4cef10f0a6, 57e43003304c, 5d7ca2e618db, 0ed61df4c822, 205add82c920, 6833e7f8dd28, deb6958155b0, 75250b296a7d, 52f179ee6657, 3a414a8a4566, 3e2b31ae5a2f, 4fbb135a070f, 9c69f5badf9a, 70d328a173ac, a36c4211b315, 205b7ceadb79, 434f7d734be3, 87339ccb1eab, 91642c72bbfa, f43fd91ddfa1, b4487aeddbde, 57dff298b295, e711f7d91f25, 4f561bd03cc2, 89033d654f7e, 24ecadd8dc59, f807c163eb57, ce079d25df3f, f723440e893b, 3294ea6a0e58, b5976d9f7202, 277bacf7a7b8, 1a3ac6153bcd, 8b199b56eeda, 70247ae88ede, 54f3faf55eb3, d8b0ebc5f39b, 72a2fdaba8c9, 8a749d41041a, b3c3e01de81a, 1e447c6a560f, b67c2807e252, 0a8bf8660eaa, 80261a91a3d0, 5e234d8b2edb, d42e1bff66ba, 35e8e3beb833, be664a95b046
- Beispiel d0dc91f13256 (5.Sf3): 5.Sf3 entwickelt den Springer und deckt e5.
- Beispiel 5b4cef10f0a6 (5.c3): 5.c3 stützt d4 gegen den Bauern c5.
- Beispiel 57e43003304c (5.c3): 5.c3 blockt das Schach und greift den Läufer b4 an.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
