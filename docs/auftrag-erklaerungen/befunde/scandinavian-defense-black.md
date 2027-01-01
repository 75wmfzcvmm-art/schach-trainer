# scandinavian-defense-black
Karten: 72 · Einzelbefunde von Hand: 2 · Engine-Treffer: 6

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- 2bc9d0a5e047 | 4…e6 | falsch (caution) | alt: „4…Le6? sieht gut aus, aber nach 5.Lxe6 hat Weiß das bessere Spiel.“ | neu: 4…Le6? 5.Lxe6 – dein Vorteil ist weg. | Beleg: Engine Tiefe 20: 4...Le6 5. Lxe6 fxe6 6. d4 c5 7. Le3 g6 = -0.28; der Gegner steht nicht besser
- e84461802710 | 2…dxe4 | unbestätigt (Materialversprechen) (gain) | alt: „Unterm Strich gewinnst du einen Bauern.“ | neu: Weiß muss erst um seinen Bauern kämpfen. | Beleg: versprochenes Material in der Engine-Fortsetzung (Tiefe 22) nicht erreicht, Materialstand [1, 1, 1, 0, 0, 0, 0, 0], Bewertung +0.82

## Engine-Treffer (Urteile und Züge)
- 2b7e382d6b89 | 3…Lf5 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 3…Lf5 -0.59, besser 3…cxd4 +0.42 | Nachprüfung: Tiefe 20: Kartenzug 3...Lf5 4. dxc5 e6 5. b4 = -0.60, beste 3...cxd4 4. Dxd4 Sc6 5. Lb5 = +0.32
- d2b904eb5dc0 | 3…Lf5 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 3…Lf5 -0.59, besser 3…cxd4 +0.42 | Nachprüfung: Tiefe 20: Kartenzug 3...Lf5 4. dxc5 e6 5. b4 = -0.60, beste 3...cxd4 4. Dxd4 Sc6 5. Lb5 = +0.32
- 2bc9d0a5e047 | 4…e6 | Urteil in „Vorsicht“ passt nicht zur Engine | 4…Le6? sieht gut aus, aber nach 5.Lxe6 hat Weiß das bessere Spiel. — „das bessere Spiel“ für den Gegner passt nicht: 4…Le6 -0.14, Kartenzug +1.50 (beste 4…e6 +1.50) | Nachprüfung: Tiefe 20: Kartenzug 4...e6 5. d4 exd3 6. Lxd3 = +1.44, beste 4...e6 5. d4 exd3 6. Lxd3 = +1.54 | genannter Zug 4...Le6 5. Lxe6 fxe6 6. d4 c5 7. Le3 g6 = -28
- 3c02d9cca7e6 | 3…Lf5 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 3…Lf5 -0.59, besser 3…cxd4 +0.42 | Nachprüfung: Tiefe 20: Kartenzug 3...Lf5 4. dxc5 e6 5. b4 = -0.60, beste 3...cxd4 4. Dxd4 Sc6 5. Lb5 = +0.32
- c505e4327da3 | 3…Lf5 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 3…Lf5 -0.59, besser 3…cxd4 +0.42 | Nachprüfung: Tiefe 20: Kartenzug 3...Lf5 4. dxc5 e6 5. b4 = -0.60, beste 3...cxd4 4. Dxd4 Sc6 5. Lb5 = +0.32
- bb5171e45395 | 3…Lf5 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 3…Lf5 -0.59, besser 3…cxd4 +0.42 | Nachprüfung: Tiefe 20: Kartenzug 3...Lf5 4. dxc5 e6 5. b4 = -0.60, beste 3...cxd4 4. Dxd4 Sc6 5. Lb5 = +0.32

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 3 Karten (zu lang / zwei Gedanken)
IDs: 7e0c351ccb98, 897ff3319a84, 9eb03e6615a7
- Beispiel 7e0c351ccb98 (4…Sc6): Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.
- Beispiel 897ff3319a84 (3…Sc6): Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 4…Dxd4 richtig. Spielst du das hier, dann kommt 4.Dxd4! und du verlierst die Dame.
- Beispiel 9eb03e6615a7 (3…Lg4): Steht der weiße Bauer schon auf d4 und dein Springer auf c6, ist dort 4…e5 richtig. Spielst du das hier, dann steht nach 4.Sc3 Weiß klar besser.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 40 Karten (Alternative fehlt)
IDs: 03a222e558fa, 3c02d9cca7e6, fee8e16e133d, 4e54154c0d52, 0aebb130cf3f, 9808de62e9d8, 2b4ee22b4970, 8a52bcb6c296, d99ff44d4361, c1f1f3aeee1a, c505e4327da3, bb5171e45395, 0184cf3a8fc5, 8ea7135d1bfd, 8a204143142a, c5e5f35cb4ae, 1d1d27a7de8b, a8b08d65089d, 9be7c26bc91a, bc1d259180f3, 357b2c9f9648, d1bd2bed6d67, b1adc98d50d5, 0ad12662e09d, af68b4eee403, 429443b12d46, 928dc2764d36, 3cd5348bf49e, 7e9991c2010a, bf13287ebe49, 1acab366dc4e, 7d15e4e38543, f6cfdd00adce, 73ff5c833d04, 6d7ab0d46a87, 4588c406646b, 129085b9c355, 10269a2e8b39, 61afb12f05cc, aa127aad5ee9
- Beispiel 03a222e558fa (3…e5): Nach 3.Sd5 spielst du dagegen 3…c6.
- Beispiel 3c02d9cca7e6 (4…e6): Nach 4.c3 spielst du dagegen 4…Sc6.
- Beispiel fee8e16e133d (4…Lg4): Den Zug 4…Lg4 spielst du auch nach 4.Lb5.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 25 Karten (Sprache)
IDs: fee8e16e133d, 4e54154c0d52, 0aebb130cf3f, 9808de62e9d8, 2b4ee22b4970, 8a52bcb6c296, c505e4327da3, 0184cf3a8fc5, 8ea7135d1bfd, c5e5f35cb4ae, 1d1d27a7de8b, a8b08d65089d, bc1d259180f3, 357b2c9f9648, d1bd2bed6d67, b1adc98d50d5, af68b4eee403, 7e9991c2010a, bf13287ebe49, f6cfdd00adce, 6d7ab0d46a87, 4588c406646b, 129085b9c355, 10269a2e8b39, aa127aad5ee9
- Beispiel fee8e16e133d (4…Lg4): Gegen 4.d4 spielst du 4…Lg4: Das fesselt den Springer f3 an die Dame d1 und entwickelt den Läufer.
- Beispiel 4e54154c0d52 (4…Lg4): Gegen 4.c3 spielst du 4…Lg4: Das fesselt den Springer f3 an die Dame d1 und entwickelt den Läufer.
- Beispiel 0aebb130cf3f (3…Sc6): Gegen 3.f4 spielst du 3…Sc6: Das entwickelt den Springer und kontrolliert d4.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 1 Karten (Floskel)
IDs: 0184cf3a8fc5
- Beispiel 0184cf3a8fc5 (5…bxc6): Gegen 5.Lxc6+ schlägst du mit 5…bxc6 zurück, sonst fehlt dir eine Figur.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 4 Karten (Zug nicht begründet)
IDs: 72f1ce269093, c001e50bfbf9, 2bc9d0a5e047, 949342daedb5
- Beispiel 72f1ce269093 (4…e5): 4…Lf5? sieht gut aus, aber nach 5.Sc3 steht Weiß klar besser.
- Beispiel c001e50bfbf9 (4…Lg4): 4…c4? sieht gut aus, aber nach 5.b3 steht Weiß klar besser.
- Beispiel 2bc9d0a5e047 (4…e6): 4…Le6? sieht gut aus, aber nach 5.Lxe6 hat Weiß das bessere Spiel.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 14 Karten (Floskel)
IDs: 42fcf2b874d5, 5c23db834004, e631458796ba, 7e0c351ccb98, 0aebb130cf3f, 8ea7135d1bfd, 1d1d27a7de8b, b1adc98d50d5, af68b4eee403, bf13287ebe49, f6cfdd00adce, 6d7ab0d46a87, 129085b9c355, 10269a2e8b39
- Beispiel 42fcf2b874d5 (4…Sf6): 4…Sf6 entwickelt den Springer und kontrolliert e4 und d5.
- Beispiel 5c23db834004 (4…Sf6): 4…Sf6 entwickelt den Springer und bremst den Bauernzug nach d5.
- Beispiel e631458796ba (4…Sf6): 4…Sf6 entwickelt den Springer und kontrolliert d5.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 29 Karten (Alternative fehlt)
IDs: 2b7e382d6b89, 1854831b3833, 42fcf2b874d5, 5c23db834004, 9f0461a7a91a, e631458796ba, 03a222e558fa, 3c02d9cca7e6, fee8e16e133d, 4e54154c0d52, 0aebb130cf3f, 9808de62e9d8, 2b4ee22b4970, c505e4327da3, 8ea7135d1bfd, 8a204143142a, 1d1d27a7de8b, 9be7c26bc91a, bc1d259180f3, b1adc98d50d5, af68b4eee403, 3cd5348bf49e, 7e9991c2010a, bf13287ebe49, 1acab366dc4e, 73ff5c833d04, 129085b9c355, 10269a2e8b39, 61afb12f05cc
- Beispiel 2b7e382d6b89 (4…Sc6): 4…e6 (49 %) -0.05, 4…cxd4 (22 %) -0.12 (Kartenzug +0.00)
- Beispiel 1854831b3833 (4…f5): 4…Sc6 (23 %) +0.94 (Kartenzug +0.71)
- Beispiel 42fcf2b874d5 (4…Sf6): 4…c6 (18 %) -0.75 (Kartenzug -0.74)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 8 Karten (Alternative fehlt)
IDs: c001e50bfbf9, 2b1a64c2808c, 98f877176108, 113cb2df6cf7, fee8e16e133d, 8a52bcb6c296, c1f1f3aeee1a, 429443b12d46
- Beispiel c001e50bfbf9 (4…Lg4): 4…e6 (16 % spielen das) -0.37 (Kartenzug +0.68)
- Beispiel 2b1a64c2808c (4…Dxd4): 4…De6+ (16 % spielen das) -2.45 (Kartenzug +0.49)
- Beispiel 98f877176108 (5…Dd7): 5…Dh5 (15 % spielen das) -1.28 (Kartenzug -0.09)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 46 Karten (Alternative fehlt)
IDs: 9abc45fbc9b1, 2b7e382d6b89, d2b904eb5dc0, 7224b0299cfd, 1854831b3833, f11eda5c8dd0, 42fcf2b874d5, 5c23db834004, e631458796ba, 2b1a64c2808c, 03a222e558fa, 3c02d9cca7e6, fee8e16e133d, 4e54154c0d52, 9808de62e9d8, 2b4ee22b4970, 8a52bcb6c296, d99ff44d4361, 4f9e197ae980, c1f1f3aeee1a, c505e4327da3, bb5171e45395, 8a204143142a, c5e5f35cb4ae, 1d1d27a7de8b, a8b08d65089d, 9be7c26bc91a, bc1d259180f3, 357b2c9f9648, d1bd2bed6d67, b1adc98d50d5, 0ad12662e09d, af68b4eee403, 429443b12d46, 928dc2764d36, 3cd5348bf49e, 7e9991c2010a, 1acab366dc4e, 7d15e4e38543, 73ff5c833d04, 6d7ab0d46a87, 4588c406646b, 129085b9c355, 10269a2e8b39, 61afb12f05cc, aa127aad5ee9
- Beispiel 9abc45fbc9b1 (4…Sc6): 4…Sc6 entwickelt den Springer und macht den Weg für die lange Rochade frei.
- Beispiel 2b7e382d6b89 (4…Sc6): 4…Sc6 greift den Bauern d4 ein zweites Mal an.
- Beispiel d2b904eb5dc0 (4…e6): 4…e6 stützt d5, und der Läufer f8 deckt jetzt den Bauern c5.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
