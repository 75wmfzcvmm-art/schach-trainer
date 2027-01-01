# sicilian-defense-black
Karten: 71 · Einzelbefunde von Hand: 3 · Engine-Treffer: 0

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- 0d046a4f2b2f | 5…a6 | Sprache (why) | alt: „5…a6 nimmt den weißen Figuren das Feld b5 und bereitet b5 vor.“ | neu: 5…a6 nimmt Weiß das Feld b5 und bereitet …b5 vor. | Beleg: Satz widerspricht sich: "nimmt den weißen Figuren das Feld b5 und bereitet b5 vor"
- 84dde85479e4 | 3…Sf6 | Sprache (why) | alt: „3…Sf6 greift e4 an. Mit Sc3 kann Weiß nicht decken, dort steht ein Bauer.“ | neu: 3…Sf6 greift e4 an – Sc3 geht nicht, weil dort ein Bauer steht.
- c224d33c1d3d | 3…Sd5 | zu lang / zwei Gedanken (mixup) | alt: „Steht der weiße Bauer noch auf e4, schlägst du mit 3…Sxe4. Hier ist e4 leer: Gehst du mit dem Springer nach e4, fängt ihn 4.d3.“ | neu: (streichen; als Vorsicht: 3…Se4? wird mit 4.d3 gefangen.)

## Engine-Treffer (Urteile und Züge)

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 3 Karten (zu lang / zwei Gedanken)
IDs: c224d33c1d3d, 83fe126570fb, b1c340520d27
- Beispiel c224d33c1d3d (3…Sd5): Steht der weiße Bauer noch auf e4, schlägst du mit 3…Sxe4. Hier ist e4 leer: Gehst du mit dem Springer nach e4, fängt ihn 4.d3.
- Beispiel 83fe126570fb (3…Sxe4): Steht der weiße Bauer schon auf e5, ist 3…Sd5 richtig. Hier würde 4.exd5 den Springer schlagen.
- Beispiel b1c340520d27 (4…cxd4): Steht der weiße Springer auf g1 statt auf f3 und dein Bauer auf d7 statt auf d6, ist 3…Sxe4 richtig, nicht 3…cxd4.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 45 Karten (Alternative fehlt)
IDs: 121f3a035120, cc6a1332a068, 8834c0ba0868, 967d7656a1c1, bad2aba9369b, fe99b3cd0743, 7dbcbdd19252, 7c6990d8407c, ef03d8987cb7, 0278b4c70b6d, fc8d36c9c919, d0a14448a79e, ba5e791c8c87, dbf60df1df06, 5d8667605960, 860eced3a46c, 9a26c9c86671, 474856fb3245, c13a4e55b69b, 2f189f7b3d42, 1f0e58f37d1b, 7940d5f7d65a, 6e688d083419, 0d046a4f2b2f, 8813644f34fb, a44677b0b22d, 2638a8f7f7c2, 8ce575b45878, 17ef9fe56f84, d6588765a6ea, a65e2e9ecb72, 2049b4c7facb, d38fdec63805, e4be0fb889bc, e43a8a36c154, 8ec0a6ff7b7f, b81a2384bb5c, 27383b432409, 23be863555f0, 78bfed840742, 8cc53d9895b6, 0ff149e66bcd, d7231f74ea6a, c02a63ac3782, 7147d15c8818
- Beispiel 121f3a035120 (3…Sc6): Nach 3.d4 spielst du dagegen 3…cxd4.
- Beispiel cc6a1332a068 (3…Sd4): Nach 3.Sf3 spielst du dagegen 3…e5.
- Beispiel 8834c0ba0868 (3…g6): Nach 3.Sf3 spielst du dagegen 3…e5.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 17 Karten (Sprache)
IDs: 121f3a035120, bad2aba9369b, fe99b3cd0743, fc8d36c9c919, d0a14448a79e, 9a26c9c86671, 6e688d083419, 8813644f34fb, 2638a8f7f7c2, a65e2e9ecb72, 2049b4c7facb, 27383b432409, 23be863555f0, 78bfed840742, 8cc53d9895b6, 0ff149e66bcd, d7231f74ea6a
- Beispiel 121f3a035120 (3…Sc6): Gegen 3.Df3 entwickelt 3…Sc6 den Springer und kontrolliert d4 und e5.
- Beispiel bad2aba9369b (4…Ld7): Gegen 4.Lb5+ stellt sich 4…Ld7 dem Schach in den Weg und entwickelt den Läufer.
- Beispiel fe99b3cd0743 (4…Sc6): Gegen 4.d3 entwickelt 4…Sc6 den Springer und kontrolliert d4 und e5.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 3 Karten (Zug nicht begründet)
IDs: 3f5583ada8fb, 55a7c4024539, f5599ba8efb2
- Beispiel 3f5583ada8fb (5…h6): 5…g6? sieht gut aus, aber nach 6.Sc3 ist dein Vorteil weg.
- Beispiel 55a7c4024539 (6…Sxe4): 6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.
- Beispiel f5599ba8efb2 (5…h6): 5…Sd5? sieht gut aus, aber nach 6.Sxf7 steht Weiß klar besser.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 9 Karten (Floskel)
IDs: 13f569ae3470, 16b842e012ed, 83c6868b8476, 121f3a035120, fe99b3cd0743, fc8d36c9c919, d0a14448a79e, 2049b4c7facb, 0ff149e66bcd
- Beispiel 13f569ae3470 (3…Sc6): 3…Sc6 entwickelt den Springer und kontrolliert d4.
- Beispiel 16b842e012ed (3…Sc6): 3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.
- Beispiel 83c6868b8476 (3…e5): 3…e5 kontrolliert d4, damit Weiß die Mitte nicht leicht öffnet.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 43 Karten (Alternative fehlt)
IDs: e4f7421b2496, 96015c501787, 13f569ae3470, 16b842e012ed, 83c6868b8476, 1d5c58ba0881, b50ea1fe86a4, 9a4b0d82f1c9, 121f3a035120, cc6a1332a068, 8834c0ba0868, bad2aba9369b, 7dbcbdd19252, 7c6990d8407c, ef03d8987cb7, 0278b4c70b6d, fc8d36c9c919, d0a14448a79e, ba5e791c8c87, 5d8667605960, 860eced3a46c, 9a26c9c86671, 474856fb3245, 2f189f7b3d42, 1f0e58f37d1b, 7940d5f7d65a, 6e688d083419, 0d046a4f2b2f, 8813644f34fb, a44677b0b22d, 2638a8f7f7c2, 8ce575b45878, d6588765a6ea, 2049b4c7facb, d38fdec63805, b81a2384bb5c, 27383b432409, 78bfed840742, 8cc53d9895b6, 0ff149e66bcd, d7231f74ea6a, c02a63ac3782, 7147d15c8818
- Beispiel e4f7421b2496 (3…Sf6): 3…e6 (27 %) -0.29 (Kartenzug -0.18)
- Beispiel 96015c501787 (3…Sf6): 3…a6 (10 %) -0.31, 3…Sc6 (28 %) -0.41 (Kartenzug -0.35)
- Beispiel 13f569ae3470 (3…Sc6): 3…a6 (29 %) -0.08, 3…d5 (23 %) -0.08 (Kartenzug -0.05)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 6 Karten (Alternative fehlt)
IDs: 3f5583ada8fb, 967d7656a1c1, 2049b4c7facb, e43a8a36c154, f5599ba8efb2, 10853f21a38d
- Beispiel 3f5583ada8fb (5…h6): 5…Le7 (23 % spielen das) +0.30 (Kartenzug +1.52)
- Beispiel 967d7656a1c1 (4…Sxe4): 4…g6 (21 % spielen das) -0.65 (Kartenzug +0.53)
- Beispiel 2049b4c7facb (4…Le7): 4…Sf6 (30 % spielen das) -1.63 (Kartenzug -0.37)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 43 Karten (Alternative fehlt)
IDs: e4f7421b2496, 96015c501787, 84dde85479e4, 13f569ae3470, 8379d7e75179, 83c6868b8476, fc3ce21cf1bf, b50ea1fe86a4, 9a4b0d82f1c9, d0cabb87de52, c224d33c1d3d, 83fe126570fb, e4398fae1114, 8834c0ba0868, 967d7656a1c1, bad2aba9369b, 7dbcbdd19252, ba5e791c8c87, dbf60df1df06, 5d8667605960, 9a26c9c86671, 474856fb3245, 2f189f7b3d42, 6e688d083419, 8813644f34fb, 2638a8f7f7c2, 8ce575b45878, 17ef9fe56f84, d6588765a6ea, 2049b4c7facb, d38fdec63805, e4be0fb889bc, e43a8a36c154, 8ec0a6ff7b7f, b81a2384bb5c, 23be863555f0, 78bfed840742, 8cc53d9895b6, d7231f74ea6a, c02a63ac3782, 7147d15c8818, 10853f21a38d, a9fd7d0f4fe8
- Beispiel e4f7421b2496 (3…Sf6): 3…Sf6 entwickelt den Springer und greift den Bauern e4 an.
- Beispiel 96015c501787 (3…Sf6): 3…Sf6 entwickelt den Springer und setzt e4 unter Druck.
- Beispiel 84dde85479e4 (3…Sf6): 3…Sf6 greift e4 an. Mit Sc3 kann Weiß nicht decken, dort steht ein Bauer.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
