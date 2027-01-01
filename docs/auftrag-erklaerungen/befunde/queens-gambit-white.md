# queens-gambit-white
Karten: 106 · Einzelbefunde von Hand: 5 · Engine-Treffer: 1

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- d7c08f03e34e | 5.Da4+ | falsch (caution) | alt: „5.Le3 wirkt verlockend, aber nach 5…b6 hat Schwarz das bessere Spiel.“ | neu: 5.Le3? 5…b6 – dein Vorteil ist weg. | Beleg: Engine Tiefe 20: 5. Le3 b6 6. Se5 Sf6 7. Sc3 e6 8. Da4+ = -0.07; der Gegner steht nicht besser
- ee61ca049138 | 6.Dxb4 | Zug nicht begründet (why) | alt: „6.Dxb4 schlägt den Springer b4 und greift zugleich die Bauern c4 und b7 an.“ | neu: 6.Dxb4 – der Springer ist ungedeckt, du gewinnst eine Figur. | Beleg: Hauptgrund steht erst im zweiten Klick
- 4784d99f6a5d | 4.e4 | unbestätigt (Materialversprechen) (gain) | alt: „Unterm Strich gewinnst du einen Bauern.“ | neu: Den Bauern auf c4 holst du zurück und stehst klar besser. | Beleg: versprochenes Material in der Engine-Fortsetzung (Tiefe 22) nicht erreicht, Materialstand [1, 0, 0, 0, 0, 0, 0, 0], Bewertung +2.61
- cea3ae628c26 | 5.e4 | unbestätigt (Materialversprechen) (gain) | alt: „Unterm Strich gewinnst du einen Bauern.“ | neu: Den Bauern auf c4 holst du zurück und stehst besser. | Beleg: versprochenes Material in der Engine-Fortsetzung (Tiefe 22) nicht erreicht, Materialstand [1, 1, 1, 0, 3, 0, 0, 0], Bewertung +1.65
- c140a150150a | 5.cxd5 | unbestätigt (Materialversprechen) (gain) | alt: „Unterm Strich gewinnst du einen Bauern.“ | neu: Du stehst klar besser (Schwarz holt den Bauern zurück). | Beleg: versprochenes Material in der Engine-Fortsetzung (Tiefe 22) nicht erreicht, Materialstand [1, 0, 0, -3, 0, 0, 0, 0], Bewertung +3.53

## Engine-Treffer (Urteile und Züge)
- d7c08f03e34e | 5.Da4+ | Urteil in „Vorsicht“ passt nicht zur Engine | 5.Le3 wirkt verlockend, aber nach 5…b6 hat Schwarz das bessere Spiel. — „das bessere Spiel“ für den Gegner passt nicht: 5.Le3 -0.09, Kartenzug +2.08 (beste 5.Da4+ +2.08) | Nachprüfung: Tiefe 20: Kartenzug 5. Da4+ c6 6. Ld2 b6 = +2.15, beste 5. Da4+ c6 6. Ld2 b6 = +2.05 | genannter Zug 5. Le3 b6 6. Se5 Sf6 7. Sc3 e6 8. Da4+ = -7

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 7 Karten (zu lang / zwei Gedanken)
IDs: 7a61acef1bbc, 0e0b99119213, 7c4b16fc9656, 5fc7ae9f439f, 828f7f81f8c8, b2f4aeac8d57, a762a6909c40
- Beispiel 7a61acef1bbc (5.Da4+): Steht dein Bauer auf d4 statt auf d5 und der schwarze Springer auf c6 statt auf b4, ist 4.e4 richtig.
- Beispiel 0e0b99119213 (4.Sc3): Steht dein Springer schon auf c3 und die schwarze Dame auf a5, ist 5.Ld2 richtig.
- Beispiel 7c4b16fc9656 (5.Lxc4): Steht der schwarze Springer auf c6 statt auf b8 und der Läufer auf f8 statt auf b4, ist 5.Sf3 richtig.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 44 Karten (Alternative fehlt)
IDs: 50b1890ad459, 7721971930af, 251b02aec253, cbbefc1729c4, 817f4ac0ec05, 821c7f9a7249, dc42255e294c, 9a8f6ce8bdb2, f68248d16630, 3d17d4c0d33f, f72d8c562cb4, 26b1a7071c93, ccc00475a880, a35bb42f0df4, d7bfa8e7d9a8, f0968b07aff8, 44b2bf58a17f, efc7d0a0e602, b699d5c13815, 823e08d991d8, 5a709b4685dd, c8db6494a522, 157e427479d9, 4086ff66e251, a5f1260f49b5, aae3be1fd426, e2b52603ee8e, 86d0fa0a61c0, 0b7dc6908919, 995cf22cd067, 25d4dcba5faf, 97f82487d753, 855e846ad759, 25fb263efbe7, 51e4660576e3, 803786fee60f, bcd828e648b1, a39ebf45514b, 2a182eb3a80d, 9ef36a55369f, ff43be45c0df, e5e5b931b2cd, 65db4a7c65aa, 3e3371746a32
- Beispiel 50b1890ad459 (4.Sf3): Nach 3…Sf6 spielst du dagegen 4.cxd5.
- Beispiel 7721971930af (5.Sc3): Nach 4…Sc6 spielst du dagegen 5.Lxc4.
- Beispiel 251b02aec253 (5.Lxc4): Nach 4…b5 spielst du dagegen 5.a4.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 2 Karten (Sprache)
IDs: 50b1890ad459, 7721971930af
- Beispiel 50b1890ad459 (4.Sf3): Gegen 3…Sc6 deckt 4.Sf3 den Bauern d4 und entwickelt den Springer.
- Beispiel 7721971930af (5.Sc3): Gegen 4…Le6 entwickelt 5.Sc3 den Springer und kontrolliert e4 und d5.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 2 Karten (Floskel)
IDs: 9a8f6ce8bdb2, ccc00475a880
- Beispiel 9a8f6ce8bdb2 (5.Dxf3): 5.Dxf3 schlägt zurück, sonst fehlt dir eine Figur, und greift den Bauern b7 an.
- Beispiel ccc00475a880 (5.bxc3): 5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Was droht“ zeigt die eigene Drohung — 5 Karten (Sprache)
IDs: c4fb09d51386, ee0341d3e1d2, 4447e7922dca, c90b1c4add81, dfc36c264109
- Beispiel c4fb09d51386 (6.d5): Danach drohst du 7.Da4 mit Fesselung des Springers c6.
- Beispiel ee0341d3e1d2 (6.d5): Danach drohst du 7.Da4 mit Fesselung des Springers c6.
- Beispiel 4447e7922dca (6.d5): Danach drohst du 7.Da4 mit Fesselung des Springers c6.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### „Das bringt“ enthält eine gegnerische Drohung — 3 Karten (Sprache)
IDs: c4fb09d51386, ee0341d3e1d2, dfc36c264109
- Beispiel c4fb09d51386 (6.d5): Sonst droht Schwarz 6…Dxd4 und gewinnt einen Bauern.
- Beispiel ee0341d3e1d2 (6.d5): Sonst droht Schwarz 6…Dxd4 und gewinnt einen Bauern.
- Beispiel dfc36c264109 (6.d5): Sonst droht Schwarz 6…Dxd4 und gewinnt einen Bauern.
- Vorschlag: In das Feld „Was droht“ verschieben.
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 6 Karten (Floskel)
IDs: 20c96ff52688, 4784d99f6a5d, cea3ae628c26, 7721971930af, 3d17d4c0d33f, 823e08d991d8
- Beispiel 20c96ff52688 (4.Sc3): 4.Sc3 entwickelt den Springer und bereitet e4 vor.
- Beispiel 4784d99f6a5d (4.e4): 4.e4 öffnet dem Läufer f1 den Weg und besetzt das Zentrum.
- Beispiel cea3ae628c26 (5.e4): 5.e4 öffnet dem Läufer f1 den Weg und besetzt das Zentrum.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 33 Karten (Alternative fehlt)
IDs: 029572b03e9b, 3be3ebc7adcd, 14f29176eae8, e05bfe86c71b, 6237a819a6c8, 20c96ff52688, ad6cc38252ce, 8f53025631ee, 50f124e4cf5d, b0d7faca20b2, e466325f3127, 0ad31391a0b6, fa920f612d2d, 72add09a5890, 50b1890ad459, 251b02aec253, cbbefc1729c4, 821c7f9a7249, 3d17d4c0d33f, 26b1a7071c93, a35bb42f0df4, efc7d0a0e602, b699d5c13815, 86d0fa0a61c0, 0b7dc6908919, 995cf22cd067, 97f82487d753, 855e846ad759, bcd828e648b1, 9ef36a55369f, ff43be45c0df, e5e5b931b2cd, 3e3371746a32
- Beispiel 029572b03e9b (4.e3): 4.Sc3 (42 %) +0.17 (Kartenzug +0.27)
- Beispiel 3be3ebc7adcd (4.d5): 4.Sc3 (34 %) +0.72, 4.e3 (23 %) +0.62, 4.e4 (23 %) +0.60 (Kartenzug +0.77)
- Beispiel 14f29176eae8 (4.e3): 4.e4 (24 %) +0.31 (Kartenzug +0.26)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 13 Karten (Alternative fehlt)
IDs: 4e0eb77b7429, 41e1518d0514, f7ba370ee878, f08d474c0b30, 5fc7ae9f439f, f72d8c562cb4, 5a709b4685dd, e2b52603ee8e, 25fb263efbe7, 51e4660576e3, c140a150150a, f30cf7946cce, d7c08f03e34e
- Beispiel 4e0eb77b7429 (5.Da4+): 5.a3 (21 % spielen das) +1.94 (Kartenzug +5.11)
- Beispiel 41e1518d0514 (5.Da4+): 5.e4 (15 % spielen das) +1.08 (Kartenzug +2.08)
- Beispiel f7ba370ee878 (5.Sf3): 5.d5 (17 % spielen das) +0.02 (Kartenzug +1.33)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 57 Karten (Alternative fehlt)
IDs: 029572b03e9b, 14f29176eae8, e05bfe86c71b, 6237a819a6c8, ec1d3eb7fbc8, ad6cc38252ce, 5a9efa4dc173, 8f53025631ee, d8cf67f070fd, 50f124e4cf5d, b0d7faca20b2, e466325f3127, 0ad31391a0b6, fa920f612d2d, 4e0eb77b7429, 0e0b99119213, 667f39efc1e1, 5fc7ae9f439f, b2f4aeac8d57, 50b1890ad459, 251b02aec253, cbbefc1729c4, 817f4ac0ec05, 821c7f9a7249, dc42255e294c, 9a8f6ce8bdb2, f68248d16630, f72d8c562cb4, 26b1a7071c93, a35bb42f0df4, d7bfa8e7d9a8, f0968b07aff8, 44b2bf58a17f, efc7d0a0e602, b699d5c13815, 5a709b4685dd, c8db6494a522, 157e427479d9, aae3be1fd426, e2b52603ee8e, 86d0fa0a61c0, 0b7dc6908919, 995cf22cd067, 25d4dcba5faf, 97f82487d753, 855e846ad759, 25fb263efbe7, 51e4660576e3, 803786fee60f, bcd828e648b1, a39ebf45514b, 2a182eb3a80d, 9ef36a55369f, ff43be45c0df, e5e5b931b2cd, 65db4a7c65aa, 3e3371746a32
- Beispiel 029572b03e9b (4.e3): 4.e3 öffnet dem Läufer f1 den Weg: Er holt den Bauern c4 zurück.
- Beispiel 14f29176eae8 (4.e3): 4.e3 greift den Bauern c4 mit dem Läufer f1 an.
- Beispiel e05bfe86c71b (4.a4): 4.a4 greift den Bauern b5 an, der c4 halten soll.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
