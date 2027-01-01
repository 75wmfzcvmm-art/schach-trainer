# slav-defense-black
Karten: 99 · Einzelbefunde von Hand: 6 · Engine-Treffer: 2

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- 14f07bc9b897 | 7…Sxe4 | falsch (caution) | alt: „7…Da5? sieht gut aus, aber nach 8.Lxf6 hat Weiß das bessere Spiel.“ | neu: 7…Da5? 8.Lxf6 – dein Vorteil ist weg. | Beleg: Engine Tiefe 20: 7...Da5 8. Lxf6 exf6 9. Lxc4 La6 10. Lxa6 Dxa6 = -0.15; der Gegner steht nicht besser
- c32fab6305fa | 5…dxc4 | Sprache (tip) | alt: „Schlag auf c4, wenn du den Bauern danach mit b5 festhalten kannst.“ | neu: Nimm auf c4, wenn …b5 den Bauern halten kann.
- ad3d846c1d94 | 5…Sg4 | Sprache (threat) | alt: „Du drohst 6…Lxc5 und gewinnst zwei Bauern.“ | neu: (gehört nach gain: Danach holst du den Bauern c5.) | Beleg: Eigene Drohung steht unter "Was droht"
- 5fd455347182 | 4…dxc4 | Sprache (why) | alt: „4…dxc4! Der Läufer c1 ist schon draußen – nimm jetzt und halte den Bauern mit …b5.“ | neu: 4…dxc4! Dein Läufer ist schon draußen – nimm c4 und halte ihn mit …b5. | Beleg: "Der Läufer c1" meint einen Läufer, der nicht mehr auf c1 steht
- bf3c58c92176 | 9…b4 | unbestätigt (Materialversprechen) (gain) | alt: „Am Ende gewinnst du einen Bauern.“ | neu: Du nimmst den Bauern e4 und stehst gut. | Beleg: versprochenes Material in der Engine-Fortsetzung (Tiefe 22) nicht erreicht, Materialstand [1, 1, 1, 0, 0, -3, 0, 0], Bewertung +1.04
- cc6dd441a9d8 | 8…Da5 | unbestätigt (Materialversprechen) (gain) | alt: „Am Ende gewinnst du eine Figur.“ | neu: Der Springer a2 steht schlecht, du stehst klar besser. | Beleg: versprochenes Material in der Engine-Fortsetzung (Tiefe 22) nicht erreicht, Materialstand [1, 1, 1, 1, 1, 1, 1, 1], Bewertung +3.51

## Engine-Treffer (Urteile und Züge)
- 06da43edc4fa | 7…e6 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 7…e6 -0.39, besser 7…La6 +0.47 | Nachprüfung: Tiefe 20: Kartenzug 7...e6 8. Lxc4 Le7 9. Sf3 = -0.61, beste 7...La6 8. Le2 e6 9. Sf3 = +0.29
- 14f07bc9b897 | 7…Sxe4 | Urteil in „Vorsicht“ passt nicht zur Engine | 7…Da5? sieht gut aus, aber nach 8.Lxf6 hat Weiß das bessere Spiel. — „das bessere Spiel“ für den Gegner passt nicht: 7…Da5 -0.16, Kartenzug +2.38 (beste 7…Sxe4 +2.38) | Nachprüfung: Tiefe 20: Kartenzug 7...Sxe4 8. Le3 b3 9. Sc3 = +3.49, beste 7...Sxe4 8. h4 b3 9. Sc3 = +2.79 | genannter Zug 7...Da5 8. Lxf6 exf6 9. Lxc4 La6 10. Lxa6 Dxa6 = -15

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 3 Karten (zu lang / zwei Gedanken)
IDs: 5fd455347182, c80544704363, 22426dc1e239
- Beispiel 5fd455347182 (4…dxc4): Steht der weiße Läufer auf c1 und der Bauer auf g3, ist 4…b5 richtig. Spielst du 4…b5 hier, steht nach 5.cxb5 Weiß klar besser.
- Beispiel c80544704363 (7…g5): Steht der weiße Bauer auf e3 statt auf e4, ist 7…b5 richtig, nicht 7…g5.
- Beispiel 22426dc1e239 (7…b5): Steht schon der Bauer a4 auf dem Brett und dein Bauer auf b5, ist Lb4 richtig. Spielst du Lb4 aber hier, kommt 8.Lxc4, und du verlierst einen Bauern.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 47 Karten (Alternative fehlt)
IDs: 8964923539c8, 5e276d958c56, dcc0c018ffb4, 93392f7c851c, c7250fa105a0, 1e90f2f3847b, 4fb2c4eaabaa, ed3d3b60042d, cf9949dfd92a, 0e531f2c31bb, a1a6b9e800b9, 33402f454cb4, 3fdbbfb20da8, b239dce45dde, ef9b9b6f507c, d51f0efa0a99, 65a167779ca9, eeb42e9c34af, 788adaf68ecb, a83ec9859c8c, e4f19002a6c7, ddc5bc132fcb, 96141fe2a4a8, 91f12d6a239f, f82dfde062d1, 8f2df3106ca4, 7737323dd715, caa54efaf1a7, b1529ff43411, cd260d36cd1e, a90b810dbffc, b78188c316b2, 23ee8091f141, a11588817960, 0d845dd20132, f14ff8cb5a7d, 7daea0add3d1, 17f7d34db94e, ed13988779ab, 18b3c727ce71, 4e58744f0110, 854fce317f6d, 9113130f116e, 06da43edc4fa, a7220ece9570, 8c6b454d0fb9, 0d247097862f
- Beispiel 8964923539c8 (4…Sf6): Nach 4.Lf4 kommt zuerst 4…Sc6.
- Beispiel 5e276d958c56 (4…Sc6): Nach 4.Sc3 kommt zuerst 4…Sf6.
- Beispiel dcc0c018ffb4 (4…cxd5): Nach 4.Lf4 spielst du dagegen 4…dxc4.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 23 Karten (Sprache)
IDs: 93392f7c851c, c7250fa105a0, 1e90f2f3847b, ed3d3b60042d, cf9949dfd92a, a1a6b9e800b9, 3fdbbfb20da8, d51f0efa0a99, eeb42e9c34af, 788adaf68ecb, 96141fe2a4a8, 94d545832704, 8f2df3106ca4, b1529ff43411, b78188c316b2, 0d845dd20132, f14ff8cb5a7d, 17f7d34db94e, 18b3c727ce71, 854fce317f6d, 9113130f116e, 06da43edc4fa, 0d247097862f
- Beispiel 93392f7c851c (4…Lf5): Gegen 4.c5 entwickelst du mit 4…Lf5 den Läufer, bevor e6 ihn einsperrt.
- Beispiel c7250fa105a0 (4…Sf6): Gegen 4.e3 entwickelst du mit 4…Sf6 den Springer und deckst d5 zusätzlich.
- Beispiel 1e90f2f3847b (4…Lf5): Gegen 4.e3 bringst du mit 4…Lf5 den Läufer ins Freie, bevor e6 ihn einsperrt.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### why mit angehängtem „nach(dem) …“ — 1 Karten (zu lang / zwei Gedanken)
IDs: ef9b9b6f507c
- Beispiel ef9b9b6f507c (4…dxc4): 4…dxc4 schlägt den Bauern c4, nachdem Weiß seinen Läufer nach f4 gebracht hat.
- Vorschlag: Nachsatz streichen; why endet nach dem Grund.
Ausformuliert (alt → neu):
- 0252b5bc9956 (italian-game-white, 5.c3) | alt: „5.c3 deckt den Bauern d4, nachdem 4…Lg4 den Springer f3 an die Dame d1 gefesselt hat.“ | neu: „5.c3 stützt d4.“
- 9e8fa996161f (french-defense-advance-variation-white, 5.c3) | alt: „5.c3 deckt den Bauern d4, nachdem 4…Sge7 den Bauern d5 zusätzlich deckt.“ | neu: „5.c3 stützt d4.“
- 5f2d895082fb (kings-indian-defense-black, 7…Dxd1+) | alt: „7…Dxd1+ tauscht die Damen, nachdem Weiß mit 7.dxe5 auf e5 geschlagen hat.“ | neu: „7…Dxd1+ tauscht die Damen.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 5 Karten (Floskel)
IDs: dcc0c018ffb4, 0e531f2c31bb, 91f12d6a239f, cd260d36cd1e, 7daea0add3d1
- Beispiel dcc0c018ffb4 (4…cxd5): Ohne den Rückschlag fehlt dir ein Bauer.
- Beispiel 0e531f2c31bb (5…exd5): Sonst fehlt dir ein Bauer.
- Beispiel 91f12d6a239f (6…exd5): Sonst fehlt dir ein Bauer.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 10 Karten (Zug nicht begründet)
IDs: ad3d846c1d94, c7e88aefb3ce, 478a3e661062, 941d77ade918, 8759316a342f, 8f92eec723ed, f501a791211b, cc6dd441a9d8, 14f07bc9b897, 94c7aa5b7957
- Beispiel ad3d846c1d94 (5…Sg4): 5…Lxc5? sieht gut aus, aber nach 6.exf6 steht Weiß klar besser.
- Beispiel c7e88aefb3ce (6…b4): 6…a6? sieht gut aus, aber nach 7.axb5 ist dein Vorteil weg.
- Beispiel 478a3e661062 (7…Sxe4): 7…b3? sieht gut aus, aber nach 8.Sc3 hat Weiß das bessere Spiel.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### „Was droht“ zeigt die eigene Drohung — 2 Karten (Sprache)
IDs: ad3d846c1d94, d2a0eff07788
- Beispiel ad3d846c1d94 (5…Sg4): Du drohst 6…Lxc5 und gewinnst zwei Bauern.
- Beispiel d2a0eff07788 (5…Sg4): Du drohst 6…Lxc5 und gewinnst zwei Bauern.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 5 Karten (Floskel)
IDs: 3d03a89a404b, cf9949dfd92a, eeb42e9c34af, 788adaf68ecb, f14ff8cb5a7d
- Beispiel 3d03a89a404b (5…Lb7): 5…Lb7 entwickelt den Läufer, ohne Bauern zu riskieren.
- Beispiel cf9949dfd92a (5…Sbd7): Gegen 5.Ld3 entwickelst du mit 5…Sbd7 den Springer und kontrollierst e5.
- Beispiel eeb42e9c34af (5…Sc6): Gegen 5.e3 entwickelst du mit 5…Sc6 den Springer und kontrollierst e5.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 34 Karten (Alternative fehlt)
IDs: 0d0bb1cfddf5, 8964923539c8, 5e276d958c56, 12859641d91d, 9dea9e2621a9, c11b5858417f, 93392f7c851c, c7250fa105a0, 1e90f2f3847b, ed3d3b60042d, 1b07022dd995, cf9949dfd92a, a1a6b9e800b9, d51f0efa0a99, eeb42e9c34af, 788adaf68ecb, e4f19002a6c7, ddc5bc132fcb, 96141fe2a4a8, f82dfde062d1, 8f2df3106ca4, caa54efaf1a7, b1529ff43411, a90b810dbffc, b78188c316b2, 23ee8091f141, a11588817960, f14ff8cb5a7d, ed13988779ab, 4e58744f0110, 854fce317f6d, 9113130f116e, 06da43edc4fa, a7220ece9570
- Beispiel 0d0bb1cfddf5 (4…e6): 4…Lf5 (38 %) -0.42 (Kartenzug -0.31)
- Beispiel 8964923539c8 (4…Sf6): 4…e6 (17 %) -0.24 (Kartenzug -0.30)
- Beispiel 5e276d958c56 (4…Sc6): 4…Lf5 (10 %) -0.28, 4…Sf6 (21 %) -0.33 (Kartenzug -0.28)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 12 Karten (Alternative fehlt)
IDs: f69e59a52ba4, c1f52715737d, 941d77ade918, e025fdb0e423, 22426dc1e239, dcc0c018ffb4, bf26c8adc6b2, a90b810dbffc, 18b3c727ce71, 06da43edc4fa, 0d247097862f, fdf3fce28bd6
- Beispiel f69e59a52ba4 (4…dxc4): 4…Lf5 (40 % spielen das) -0.79 (Kartenzug +0.30)
- Beispiel c1f52715737d (7…b5): 7…g5 (22 % spielen das) -0.65 (Kartenzug +0.47)
- Beispiel 941d77ade918 (7…Se4): 7…e6 (17 % spielen das) -0.46, 7…a5 (15 % spielen das) -0.59 (Kartenzug +1.68)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 55 Karten (Alternative fehlt)
IDs: df51eb104ead, 0d0bb1cfddf5, f69e59a52ba4, f1bf1e025d2c, 38b250652780, dc629ea8b7f9, a9d6311240c5, 8964923539c8, 5e276d958c56, 12859641d91d, 9dea9e2621a9, d0abe4d97f3c, c4b452a62baf, e025fdb0e423, cdd997d120be, 42b7d6ff6b63, 1bf09343e2ee, d2a0eff07788, 5f30445b548b, dcc0c018ffb4, c7250fa105a0, 4fb2c4eaabaa, ed3d3b60042d, 1b07022dd995, 0e531f2c31bb, bf26c8adc6b2, b239dce45dde, ef9b9b6f507c, d51f0efa0a99, a83ec9859c8c, e4f19002a6c7, ddc5bc132fcb, 96141fe2a4a8, 91f12d6a239f, 94d545832704, cd90a36b798a, f82dfde062d1, 8f2df3106ca4, 7737323dd715, caa54efaf1a7, b1529ff43411, cd260d36cd1e, a90b810dbffc, 23ee8091f141, 17f7d34db94e, ed13988779ab, 18b3c727ce71, 4e58744f0110, 854fce317f6d, 9113130f116e, 06da43edc4fa, a7220ece9570, 8c6b454d0fb9, 0d247097862f, 2f7620746810
- Beispiel df51eb104ead (4…dxc4): 4…dxc4 nimmt den Bauern c4, den Weiß gerade nicht deckt.
- Beispiel 0d0bb1cfddf5 (4…e6): 4…e6 stützt d5 und macht dem Läufer f8 den Weg frei.
- Beispiel f69e59a52ba4 (4…dxc4): 4…dxc4 schlägt den ungedeckten Bauern c4.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
