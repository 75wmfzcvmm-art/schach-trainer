# italian-game-black
Karten: 126 · Einzelbefunde von Hand: 2 · Engine-Treffer: 1

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- f3fb467346a5 | 4…Dxg5 | falsch (caution) | alt: „4…Sh6? sieht verlockend aus, aber nach 5.Sf3 hat Weiß das bessere Spiel.“ | neu: 4…Sh6? 5.Sf3 – dein Vorteil ist weg. | Beleg: Engine Tiefe 20: 4...Sh6 5. Sf3 O-O 6. d3 Sg4 7. O-O Sa5 = -0.12; der Gegner steht nicht besser
- e22c49a6aec7 | 7…exd4 | unbestätigt (Materialversprechen) (gain) | alt: „Am Ende gewinnst du eine Figur.“ | neu: Du stehst auf Gewinn. | Beleg: versprochenes Material in der Engine-Fortsetzung (Tiefe 22) nicht erreicht, Materialstand [3, 3, 3, 2, 2, 1, 1, 1], Bewertung +10.05

## Engine-Treffer (Urteile und Züge)
- f3fb467346a5 | 4…Dxg5 | Urteil in „Vorsicht“ passt nicht zur Engine | 4…Sh6? sieht verlockend aus, aber nach 5.Sf3 hat Weiß das bessere Spiel. — „das bessere Spiel“ für den Gegner passt nicht: 4…Sh6 -0.15, Kartenzug +6.50 (beste 4…Dxg5 +6.50) | Nachprüfung: Tiefe 20: Kartenzug 4...Dxg5 5. O-O Dh4 6. d3 = +7.09, beste 4...Dxg5 5. O-O Dh4 6. d4 = +6.97 | genannter Zug 4...Sh6 5. Sf3 O-O 6. d3 Sg4 7. O-O Sa5 = -12

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 11 Karten (zu lang / zwei Gedanken)
IDs: 23618be5855a, 05734e5c962b, 181bfccb6a59, b70f8090d916, c769f74f4273, 1dc6cfd067f7, 2d81e337dc91, 226633758a9f, 7a480917f560, bd24a843390c, 642db8034556
- Beispiel 23618be5855a (5…De7): Steht der weiße Springer auf g5 und dein Bauer noch auf e5, ist 5…Sh6 richtig. Hier steht nach 6.Le3 Weiß klar besser.
- Beispiel 05734e5c962b (6…Lb4+): Steht der weiße Bauer noch auf c3 und dein Bauer noch auf e5, ist exd4 richtig, nicht Lb4.
- Beispiel 181bfccb6a59 (6…d5): Steht der weiße Läufer schon auf b5 und dein Bauer auf d5, ist Se4 richtig. Spielst du das hier, steht nach Ld5 Weiß klar besser.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 47 Karten (Alternative fehlt)
IDs: 2bd6e4aa10f4, cd0a811ccd76, f6de44239d46, 4f6ca62a25ef, 809af1810a74, 3583e4944f5f, 7971a980763a, c6b9dc34b35c, 59e90129c676, 6adddd6f02c2, 855945cd4c1d, 49cfce03eeae, faf3b153ae16, 359258128748, 8b14beb764ae, 92fc34da515b, 6a91f3f00950, 50033caf3ca0, ada7eb2dc667, ec8969f6d8a5, 8ba72917212b, f79d101d35cf, 5802a10a67b3, f90c40c66bd3, 60c3fb26469e, 518785d19261, d20fca00efa9, 5894b292721b, dfa2ec80739d, 3df3fafbe5e5, b10eea21b2db, 214c0eb97442, 351ee345358c, cf2dd63a9e7f, d5b0e113f117, 391b3ffa5d71, b3c0cc11e782, 9e0e7ad671af, 5354258f038b, c24d89cb8725, 028d9db340bb, 3b3989b98bfe, 2c71e1ea27d9, be3b8fb94670, bb3f12fd5972, 5bb20d895ac9, 5cf1902273f7
- Beispiel 2bd6e4aa10f4 (5…d6): Nach 5.Sg5 spielst du dagegen 5…0-0.
- Beispiel cd0a811ccd76 (5…O-O): Nach 5.d3 spielst du dagegen 5…d6.
- Beispiel f6de44239d46 (5…O-O): Nach 5.d3 spielst du dagegen 5…d6.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 1 Karten (Sprache)
IDs: cf2dd63a9e7f
- Beispiel cf2dd63a9e7f (6…Sf6): Gegen 6.0-0 greift 6…Sf6 den Bauern e4 an und entwickelt den Springer.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 3 Karten (Floskel)
IDs: 0542ba78fc82, 60c3fb26469e, 518785d19261
- Beispiel 0542ba78fc82 (7…dxc4): 7…dxc4! Läufer gegen Läufer: Nimm sofort zurück, sonst fehlt dir eine Figur.
- Beispiel 60c3fb26469e (6…Txf7): Gegen 6.Sxf7 schlägt 6…Txf7 den Springer zurück, sonst fehlt dir ein Bauer.
- Beispiel 518785d19261 (6…Txf7): Gegen 6.Lxf7+ schlägt 6…Txf7 den Läufer zurück, sonst fehlt dir ein Bauer.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 16 Karten (Zug nicht begründet)
IDs: f3fb467346a5, 627b0eff22c5, 28e3cda411dc, ce72bf9227b6, 475d5d713ef3, 45d4f84a4a19, 231066bfea3a, 7e9c98e959ab, 974abb4f25d8, 580230846ff8, ca6804f1f5cf, 5fec7c34dacc, e22c49a6aec7, 830d3bfa126d, 861ec105c1d7, 855c0c6bb763
- Beispiel f3fb467346a5 (4…Dxg5): 4…Sh6? sieht verlockend aus, aber nach 5.Sf3 hat Weiß das bessere Spiel.
- Beispiel 627b0eff22c5 (5…Sh6): 5…d5? sieht verlockend aus, aber nach 6.Lxd5 hat Weiß das bessere Spiel.
- Beispiel 28e3cda411dc (5…Lxd4): 5…exd4? sieht verlockend aus, aber nach 6.Lxf7+ steht Weiß klar besser.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### „Was droht“ zeigt die eigene Drohung — 9 Karten (Sprache)
IDs: 7e9c98e959ab, ca6804f1f5cf, b5d9ad07622e, 830d3bfa126d, 36a9abb9e309, 47da798e122b, 0542ba78fc82, 8b9cb78ec3c8, 642db8034556
- Beispiel 7e9c98e959ab (6…Sxe4): Du drohst 7…Lxf2+: Schach an den König g1 und Angriff auf den Turm e1.
- Beispiel ca6804f1f5cf (7…Sxe4): Du drohst 8…Sxc3 und gewinnst die Qualität (einen Turm gegen eine kleinere Figur).
- Beispiel b5d9ad07622e (9…d5): Du drohst 10…dxc4 und gewinnst eine Figur.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 1 Karten (Floskel)
IDs: ada7eb2dc667
- Beispiel ada7eb2dc667 (6…Lb6): Gegen 6.Le3 kontrolliert 6…Lb6 das Feld d4.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### „gewinnst Material“ / „bald matt“ — 1 Karten (Floskel)
IDs: 9c4d5929b012
- Beispiel 9c4d5929b012 (10…Se7): Sonst droht 11.dxc6, und Weiß gewinnt Material.
- Vorschlag: Konkret: welche Figur, mit welchem Zug.
Ausformuliert (alt → neu):
- d5a2163575ca (italian-game-white, 5.Sh4) | alt: „Du drohst 6.Dh5+ und setzt bald matt.“ | neu: „Du drohst 6.Dh5+ mit Mattangriff.“
- 8205e2b074e7 (caro-kann-defense-advance-variation-white, 10.b4) | alt: „Schwarz droht sonst 10…Lxe3 und gewinnt Material.“ | neu: „Sonst nimmt 10…Lxe3 deinen Läufer.“
- 9c4d5929b012 (italian-game-black, 10…Se7) | alt: „Sonst droht 11.dxc6, und Weiß gewinnt Material.“ | neu: „Sonst nimmt 11.dxc6 deinen Springer.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 29 Karten (Alternative fehlt)
IDs: 93cf08ab948f, 214e3bb5eca2, 7c7c1e630c7a, 35b5b758f73a, cb43ec124d17, 2a69e95044a7, 2bd6e4aa10f4, cd0a811ccd76, 4f6ca62a25ef, 3583e4944f5f, 3ac7188b1520, 59e90129c676, 855945cd4c1d, 359258128748, 82e825df9438, 92fc34da515b, ada7eb2dc667, 8ba72917212b, f79d101d35cf, f90c40c66bd3, d20fca00efa9, 214c0eb97442, cf2dd63a9e7f, 391b3ffa5d71, 5354258f038b, c24d89cb8725, 3b3989b98bfe, 5bb20d895ac9, 5cf1902273f7
- Beispiel 93cf08ab948f (5…h6): 5…d6 (17 %) -0.11 (Kartenzug -0.06)
- Beispiel 214e3bb5eca2 (5…d6): 5…h6 (24 %) -0.12 (Kartenzug -0.20)
- Beispiel 7c7c1e630c7a (5…d6): 5…h6 (24 %) -0.17 (Kartenzug -0.18)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 14 Karten (Alternative fehlt)
IDs: ad70a489d0c7, e468de1bd518, 231066bfea3a, 23618be5855a, 05734e5c962b, 181bfccb6a59, 226633758a9f, 809af1810a74, b3c0cc11e782, bb3f12fd5972, 48d6ff06c49f, 861ec105c1d7, 7a480917f560, 4ec0ab9d3a7c
- Beispiel ad70a489d0c7 (5…De7): 5…d5 (17 % spielen das) -1.82, 5…Sh6 (17 % spielen das) -2.61, 5…Se6 (17 % spielen das) -4.62 (Kartenzug +0.42)
- Beispiel e468de1bd518 (5…Dh4): 5…d6 (31 % spielen das) +0.58 (Kartenzug +6.59)
- Beispiel 231066bfea3a (6…d5): 6…De7 (16 % spielen das) -2.54 (Kartenzug -0.03)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 60 Karten (Alternative fehlt)
IDs: 5d99cf2c3e07, 9c31efda873b, 93cf08ab948f, 214e3bb5eca2, e9b7d6ab3eca, 8992bece1f44, 76b64df29582, 754ff2603fff, 7c7c1e630c7a, f47b8cbff8cf, 35b5b758f73a, cb43ec124d17, 433eafd85c90, 2b017ed97c74, 2a69e95044a7, 1b58d3dd2baf, 23618be5855a, 05734e5c962b, 181bfccb6a59, 36a9abb9e309, 47da798e122b, b70f8090d916, 340f41592d68, 2d81e337dc91, 2bd6e4aa10f4, cd0a811ccd76, f6de44239d46, 809af1810a74, 3ac7188b1520, 7971a980763a, 6adddd6f02c2, b9278fd737ed, faf3b153ae16, 82e825df9438, 8b14beb764ae, 6a91f3f00950, ada7eb2dc667, ec8969f6d8a5, 5802a10a67b3, f90c40c66bd3, dfa2ec80739d, 3df3fafbe5e5, 214c0eb97442, 351ee345358c, cf2dd63a9e7f, d5b0e113f117, 391b3ffa5d71, 9e0e7ad671af, 5354258f038b, c24d89cb8725, 028d9db340bb, 3b3989b98bfe, 2c71e1ea27d9, be3b8fb94670, bb3f12fd5972, 5bb20d895ac9, cd02aebe9139, 5cf1902273f7, 7a480917f560, 642db8034556
- Beispiel 5d99cf2c3e07 (5…O-O): 5…0-0 bringt den König in Sicherheit, und der Turm f8 deckt den Bauern f7.
- Beispiel 9c31efda873b (5…d6): 5…d6 deckt den Bauern e5 und öffnet dem Läufer c8 den Weg.
- Beispiel 93cf08ab948f (5…h6): 5…h6 greift den Läufer g5 an: Er muss tauschen oder zurückgehen.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
