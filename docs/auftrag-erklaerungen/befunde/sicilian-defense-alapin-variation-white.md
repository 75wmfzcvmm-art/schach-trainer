# sicilian-defense-alapin-variation-white
Karten: 114 · Einzelbefunde von Hand: 5 · Engine-Treffer: 6

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- c9d25b8fa936 | 7.Ld3 | falsch (caution) | alt: „7.Ld2 sieht verlockend aus, doch dann kommt 7…Lxc3! und dein Läufer d2 ist gefesselt.“ | neu: 7.Ld2? Dann 7…Lxc3 8.bxc3 Sxe4 – ein Bauer weg. | Beleg: Tiefe 20: 7.Ld2 -0.83 (Kartenzug 7.Ld3 +0.97); die Widerlegung ist der Bauer e4, nicht die Fesselung (Läufer darf c3 zurückschlagen)
- d600740e9294 | 4.dxc5 | Zug nicht begründet (why) | alt: „4.dxc5 tauscht auf c5 ab.“ | neu: 4.dxc5 dxc5 5.Lb5+: Schlag auf c5 – danach ist die d-Linie für deine Dame offen.
- ef689e258288 | 3.Ld3 | zu lang / zwei Gedanken (mixup) | alt: „Steht der schwarze Bauer auf g6 statt auf g7 und der schwarze Springer auf g8 statt auf f6, ist 3.Sf3 richtig.“ | neu: (streichen) | Beleg: Stellungsvergleich mit zwei "statt", für Anfänger nicht lesbar
- 2757fe9051ec | 6.Dxd5 | Zug nicht begründet (why) | alt: „6.Dxd5 schlägt den Springer d5 und nutzt den Fehler 5…dxc3.“ | neu: 6.Dxd5 – der Springer ist ungedeckt, du gewinnst eine Figur. | Beleg: Hauptgrund steht erst im zweiten Klick
- bb3f2bb15ff1 | 6.Dxd5 | Zug nicht begründet (why) | alt: „6.Dxd5 schlägt den Springer d5 und zielt auf den schwachen Punkt f7.“ | neu: 6.Dxd5 – der Springer ist ungedeckt, du gewinnst eine Figur. | Beleg: Hauptgrund steht erst im zweiten Klick

## Engine-Treffer (Urteile und Züge)
- de959e420ce5 | 4.Le3 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 4.Le3 +0.63, besser 4.d5 +1.27 (der erklärte Zug) | Nachprüfung: Tiefe 20: Kartenzug 4. Le3 e6 5. Ld3 d5 = +0.64, beste 4. d5 Sb8 5. Ld3 g6 = +1.29
- d5ca8755fe0c | 4.Le3 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 4.Le3 +0.55, besser 4.d5 +1.28 (der erklärte Zug) | Nachprüfung: Tiefe 20: Kartenzug 4. Le3 e6 5. Sf3 Sf6 = +0.73, beste 4. d5 Sb8 5. h3 g6 = +1.26
- a0f725f3580d | 4.Le3 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 4.Le3 +0.63, besser 4.d5 +1.27 | Nachprüfung: Tiefe 20: Kartenzug 4. Le3 e6 5. Ld3 d5 = +0.64, beste 4. d5 Sb8 5. Ld3 g6 = +1.29
- a0f725f3580d | 5.f3 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 5.f3 +0.24, besser 5.d5 +0.88 (der erklärte Zug) | Nachprüfung: Tiefe 20: Kartenzug 5. f3 e6 6. Le2 Le7 = +0.29, beste 5. d5 Se5 6. f4 Seg4 = +0.89
- 47b59e40f9c8 | 4.Le3 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 4.Le3 +0.63, besser 4.d5 +1.27 | Nachprüfung: Tiefe 20: Kartenzug 4. Le3 e6 5. Ld3 d5 = +0.64, beste 4. d5 Sb8 5. Ld3 g6 = +1.29
- a13e0899a771 | 5.f4 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 5.f4 -0.41, besser 5.Sf3 +0.21 (der erklärte Zug) | Nachprüfung: Tiefe 20: Kartenzug 5. f4 d6 6. cxd4 Sc6 = -0.43, beste 5. Sf3 d6 6. cxd4 Sc6 = +0.23

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 16 Karten (zu lang / zwei Gedanken)
IDs: 01efc4f4b021, 3ab274e738e0, baa055b4e5ad, a37bb76fd036, 4743a264f6cb, c08390795bd7, 660d6557473d, cc49dfcfdeb7, 0ce91bc3b1c4, 164fd0af7b74, c7169a44822c, b3e33428a3d3, c2aa3dbb6e00, 5a0833f7ac43, 044fb2db9e5e, ef689e258288
- Beispiel 01efc4f4b021 (6.d6): Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.
- Beispiel 3ab274e738e0 (7.Sc3): Steht dein Springer auf g1 statt auf f3 und der schwarze Springer auf g8 statt auf f6, ist 6.Sf3 richtig, nicht 6.Sc3.
- Beispiel baa055b4e5ad (5.Sf3): Steht der schwarze Bauer auf d5 statt auf e5 und der schwarze Bauer auf e7 statt auf d7, ist 5.exd5 richtig, nicht 5.Sf3.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 43 Karten (Alternative fehlt)
IDs: 63581836ae8a, d5ca8755fe0c, 4c9573a41afe, 73f2adf3bcf5, a0f725f3580d, 47b59e40f9c8, d64884f6572a, a26ee405410b, 04f9695ca812, 9b049a0b3c25, b380e718c672, 24c950140214, e57030fa8e3a, d71242b98a03, 0b1c1870cff2, 21cd2415c603, 31d420c0ca84, b4459678db98, ad0f21cf1a96, 841bf9595365, 02cc5f60a852, df1c43ba665c, 28d50e6a12ca, 2ad97d1b38ea, 56fa6149173b, 681615da8350, 54f40d734d09, 9e74b2885a14, fc5e3590eed4, c7098e32b6c4, 7850c5d53b77, 3a28f2d4a84c, 987f5652a12f, 214df8a7485a, cad791a78d46, babf44d485d8, 11c99d54abb6, 9b44b04b30d7, 71649e821f8a, 7527b3093ad8, 2bd8529c29aa, e73b6574c069, b0ff01a7b7ee
- Beispiel 63581836ae8a (4.Ld3): Nach 3…cxd4 spielst du dagegen 4.cxd4.
- Beispiel d5ca8755fe0c (4.Le3): Nach 3…cxd4 spielst du dagegen 4.cxd4.
- Beispiel 4c9573a41afe (4.Sf3): Nach 3…cxd4 spielst du dagegen 4.cxd4.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 43 Karten (Sprache)
IDs: 63581836ae8a, d5ca8755fe0c, 4c9573a41afe, 73f2adf3bcf5, a0f725f3580d, 47b59e40f9c8, d64884f6572a, a26ee405410b, 04f9695ca812, 9b049a0b3c25, b380e718c672, 24c950140214, e57030fa8e3a, d71242b98a03, 0b1c1870cff2, 21cd2415c603, 31d420c0ca84, b4459678db98, ad0f21cf1a96, 841bf9595365, 02cc5f60a852, df1c43ba665c, 28d50e6a12ca, 2ad97d1b38ea, 56fa6149173b, 681615da8350, 54f40d734d09, 9e74b2885a14, fc5e3590eed4, c7098e32b6c4, 7850c5d53b77, 3a28f2d4a84c, 987f5652a12f, 214df8a7485a, cad791a78d46, babf44d485d8, 11c99d54abb6, 9b44b04b30d7, 71649e821f8a, 7527b3093ad8, 2bd8529c29aa, e73b6574c069, b0ff01a7b7ee
- Beispiel 63581836ae8a (4.Ld3): Auf 3…Sf6 antwortest du mit 4.Ld3, das den Bauern e4 deckt und den Läufer entwickelt.
- Beispiel d5ca8755fe0c (4.Le3): Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.
- Beispiel 4c9573a41afe (4.Sf3): Auf 3…a6 antwortest du mit 4.Sf3, das den Bauern d4 deckt und den Springer entwickelt.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 3 Karten (Floskel)
IDs: 47b59e40f9c8, 3a28f2d4a84c, cad791a78d46
- Beispiel 47b59e40f9c8 (5.cxd4): Auf 4…cxd4 schlägst du mit 5.cxd4 zurück, sonst fehlt dir ein Bauer.
- Beispiel 3a28f2d4a84c (7.Dxf3): Auf 6…Sxf3+ schlägst du mit 7.Dxf3 zurück, sonst fehlt dir eine Figur.
- Beispiel cad791a78d46 (5.cxd4): Auf 4…cxd4 schlägst du mit 5.cxd4 zurück, sonst fehlt dir ein Bauer.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 21 Karten (Zug nicht begründet)
IDs: 2825e4a4be8e, 874d54a526d7, 6ffa87427a2c, aa9c99fa493f, 1053e304a83a, ec661b2cf934, 0ee330ed750f, 9d3949c2be45, daee0e8721ef, bb3f2bb15ff1, b6bd3e1bdaea, ae1b348698c8, ee45785ba2ae, b1eb4173c637, 35ace4aae8ce, 23626264d536, ac8a20f20f8b, c6c7bf9f1bfb, 59d640b0545b, e7814138e55f, 74bf042e9b4e
- Beispiel 2825e4a4be8e (5.d5): 5.Lb5 sieht verlockend aus, doch nach 5…Lg7 ist dein Vorteil deutlich kleiner.
- Beispiel 874d54a526d7 (5.d5): 5.Sc3 sieht verlockend aus, doch nach 5…d5 ist dein Vorteil weg.
- Beispiel 6ffa87427a2c (5.f4): 5.Lf4 sieht verlockend aus, doch nach 5…Sg6 ist dein Vorteil weg.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### „Was droht“ zeigt die eigene Drohung — 4 Karten (Sprache)
IDs: 6ffa87427a2c, daee0e8721ef, b6bd3e1bdaea, a37bb76fd036
- Beispiel 6ffa87427a2c (5.f4): Danach drohst du 6.dxe6 und gewinnst eine Figur.
- Beispiel daee0e8721ef (6.Sf3): Danach drohst du 7.f5 und gewinnst eine Figur.
- Beispiel b6bd3e1bdaea (6.d5): Danach drohst du 7.dxc6 und gewinnst eine Figur.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 2 Karten (Floskel)
IDs: daee0e8721ef, 164fd0af7b74
- Beispiel daee0e8721ef (6.Sf3): 6.Sf3 entwickelt den Springer und kontrolliert d4 und e5.
- Beispiel 164fd0af7b74 (3.Sf3): 3.Sf3 entwickelt den Springer und kontrolliert d4 und e5.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### why ab 120 Zeichen — 1 Karten (zu lang / zwei Gedanken)
IDs: 35ace4aae8ce
- Beispiel 35ace4aae8ce (7.De2+): 7.De2+! Schach auf der offenen e-Linie. Stellt Schwarz den Läufer nach e7, ist er gefesselt, und dein Bauer d6 greift ihn an.
- Vorschlag: Kürzen auf einen Grund.
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 31 Karten (Alternative fehlt)
IDs: de959e420ce5, e00b4fb444a1, 392af1188c43, 88f4f88ba5cc, 7a1e6c90999c, 63581836ae8a, d5ca8755fe0c, 73f2adf3bcf5, a0f725f3580d, d64884f6572a, a26ee405410b, 9b049a0b3c25, b380e718c672, 21cd2415c603, 31d420c0ca84, b4459678db98, 841bf9595365, 02cc5f60a852, df1c43ba665c, 28d50e6a12ca, 56fa6149173b, 681615da8350, 54f40d734d09, 9e74b2885a14, 5ba3a85a2143, 7850c5d53b77, 214df8a7485a, cad791a78d46, 9b44b04b30d7, e73b6574c069, b0ff01a7b7ee
- Beispiel de959e420ce5 (4.Le3): 4.d5 (41 %) +1.27, 4.Sf3 (29 %) +0.79 (Kartenzug +0.63)
- Beispiel e00b4fb444a1 (4.dxc5): 4.Sf3 (44 %) +1.14 (Kartenzug +1.10)
- Beispiel 392af1188c43 (4.e5): 4.Ld3 (17 %) +0.69 (Kartenzug +0.48)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 21 Karten (Alternative fehlt)
IDs: 01efc4f4b021, 2757fe9051ec, 874d54a526d7, aa9c99fa493f, 1053e304a83a, ec661b2cf934, cbccc62dada8, a37bb76fd036, 63581836ae8a, 3a80cf9506ee, 2ad97d1b38ea, 987f5652a12f, 11c99d54abb6, 71649e821f8a, 59d640b0545b, 234524b4629e, 0ce91bc3b1c4, 74bf042e9b4e, af0076a0271f, 6195d40237a4, 906b2afb4efd
- Beispiel 01efc4f4b021 (6.d6): 6.c4 (46 % spielen das) +0.95 (Kartenzug +5.61)
- Beispiel 2757fe9051ec (6.Dxd5): 6.Sxc3 (20 % spielen das) -0.59 (Kartenzug +6.15)
- Beispiel 874d54a526d7 (5.d5): 5.e5 (30 % spielen das) +0.38 (Kartenzug +2.87)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 56 Karten (Alternative fehlt)
IDs: de959e420ce5, 6a41131b42f2, e00b4fb444a1, 9ee1f011c1e3, 392af1188c43, 88f4f88ba5cc, c3183ccd004c, e3a763b78d7d, 67f0fa19a4bb, 7a1e6c90999c, 01efc4f4b021, 2757fe9051ec, fae76872974c, 2c44c19eed66, 805ede500d83, a37bb76fd036, 63581836ae8a, d5ca8755fe0c, 4c9573a41afe, 73f2adf3bcf5, d64884f6572a, a26ee405410b, 04f9695ca812, 9b049a0b3c25, b380e718c672, 24c950140214, e57030fa8e3a, d71242b98a03, 0b1c1870cff2, 21cd2415c603, 31d420c0ca84, b4459678db98, ad0f21cf1a96, 841bf9595365, 02cc5f60a852, df1c43ba665c, 28d50e6a12ca, 2ad97d1b38ea, 56fa6149173b, 681615da8350, 54f40d734d09, 9e74b2885a14, 5ba3a85a2143, fc5e3590eed4, 7850c5d53b77, 987f5652a12f, 214df8a7485a, cad791a78d46, babf44d485d8, 9b44b04b30d7, 71649e821f8a, 7527b3093ad8, 2bd8529c29aa, e73b6574c069, b0ff01a7b7ee, cc49dfcfdeb7
- Beispiel de959e420ce5 (4.Le3): 4.Le3 entwickelt den Läufer und deckt d4 zusätzlich.
- Beispiel 6a41131b42f2 (4.cxd4): 4.cxd4 schlägt zurück, und deine Bauern d4 und e4 beherrschen die Mitte.
- Beispiel e00b4fb444a1 (4.dxc5): 4.dxc5 öffnet deiner Dame die d-Linie.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
