# scotch-game-white
Karten: 119 · Einzelbefunde von Hand: 2 · Engine-Treffer: 3

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- 9f2a900f42d2 | 5.Sxe5 | Zug nicht begründet (why) | alt: „Auf 4…Sxe5 schlägst du mit 5.Sxe5 zurück und zielst auf den schwachen Punkt f7.“ | neu: 5.Sxe5 – du hast eine Figur mehr: Nichts schlägt auf e5 zurück. | Beleg: why nennt f7 statt des Figurengewinns
- 27e1af3c0436 | 8.Dxe4 | Zug nicht begründet (why) | alt: „8.Dxe4 schlägt den Springer e4.“ | neu: 8.Dxe4 – der Springer ist ungedeckt, du gewinnst eine Figur. | Beleg: Hauptgrund steht erst im zweiten Klick

## Engine-Treffer (Urteile und Züge)
- b8a7ef453168 | 8.dxc6 | „gleich gut“, aber 0,40–0,50 schlechter (gering) | „gleich gut“: 8.Se4 +2.05, Kartenzug +2.46 | Nachprüfung: Tiefe 20: Kartenzug 8. dxc6 Dxd1+ 9. Kxd1 hxg5 = +2.72, beste 8. dxc6 Dxd1+ 9. Kxd1 hxg5 = +2.61
- bcb48d483ede | 9.O-O | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 9.O-O +0.76, besser 9.Lg5 +1.37 | Nachprüfung: Tiefe 20: Kartenzug 9. O-O Le7 10. Td1 De6 = +0.67, beste 9. Lg5 Le7 10. O-O-O O-O = +1.34
- 9f1f303dce2f | 9.O-O | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 9.O-O +0.76, besser 9.Lg5 +1.37 | Nachprüfung: Tiefe 20: Kartenzug 9. O-O Le7 10. Td1 De6 = +0.67, beste 9. Lg5 Le7 10. O-O-O O-O = +1.34

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 11 Karten (zu lang / zwei Gedanken)
IDs: b6fff59e164c, 7625bc214e32, 40de9b0b7f3f, b7d7dccc9610, a94e5eb3d685, 60a1a8c0758c, 15bff498ad16, 240c86452c6b, 8c5ed1b4e444, 7c285fa378fb, e1456a729f30
- Beispiel b6fff59e164c (6.Sxc6): Steht dein Läufer noch auf c1 und der schwarze Läufer auf f8, ist 5.Sc3 richtig.
- Beispiel 7625bc214e32 (7.Dd5): Steht dein Läufer noch auf f1 und der schwarze Läufer auf f8, ist 6.Sc3 richtig.
- Beispiel 40de9b0b7f3f (5.Sc3): Steht der schwarze Bauer schon auf a6 und der Läufer auf c8, ist 5.Lxc6+ richtig, nicht 5.Sc3.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 33 Karten (Alternative fehlt)
IDs: 58a7446cfa06, 9f2a900f42d2, 948299e174d5, 8aa3275220c4, ac57fe897f8f, 4fd6a95c5ea7, a1eee34ea81a, bbca3f2d06f0, 6a232a937e38, 5e45012af349, 54cd4002f90e, 2e6006c45522, 950ce7391e93, 65057c43e76a, 0678f7f02da6, 0a6029525f80, 4697430ef7e0, aa0cb720280a, 7f412d5738b1, 526362f4510a, adde97ae97b2, 788befde22b0, 2114ed4892c6, 3f0211f92cbe, 36251b15f111, bcb48d483ede, c272ce2c2837, 9f1f303dce2f, 420d5f4af885, 885b33c4a5f3, 7ed2d4df5bb8, 9a5ad5c8463a, 50e437248c7b
- Beispiel 58a7446cfa06 (5.dxe5): Nach 4…Ld7 spielst du dagegen 5.Sc3.
- Beispiel 9f2a900f42d2 (5.Sxe5): Nach 4…Sxe4 spielst du dagegen 5.Lc4.
- Beispiel 948299e174d5 (6.Lxd4): Nach 5…Df6 spielst du dagegen 6.c3.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 23 Karten (Sprache)
IDs: 58a7446cfa06, 9f2a900f42d2, 948299e174d5, 8aa3275220c4, 4fd6a95c5ea7, a1eee34ea81a, bbca3f2d06f0, 5e45012af349, 2e6006c45522, 950ce7391e93, 65057c43e76a, 0678f7f02da6, 0a6029525f80, 7f412d5738b1, 526362f4510a, adde97ae97b2, 3f0211f92cbe, 36251b15f111, bcb48d483ede, 9f1f303dce2f, 885b33c4a5f3, 7ed2d4df5bb8, 50e437248c7b
- Beispiel 58a7446cfa06 (5.dxe5): Gegen 4…Lg4, das den Springer f3 fesselt, schlägst du mit 5.dxe5 den Bauern e5.
- Beispiel 9f2a900f42d2 (5.Sxe5): Auf 4…Sxe5 schlägst du mit 5.Sxe5 zurück und zielst auf den schwachen Punkt f7.
- Beispiel 948299e174d5 (6.Lxd4): Auf 5…Lxd4 schlägst du mit 6.Lxd4 zurück, sonst fehlt dir eine Figur.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 1 Karten (Floskel)
IDs: 948299e174d5
- Beispiel 948299e174d5 (6.Lxd4): Auf 5…Lxd4 schlägst du mit 6.Lxd4 zurück, sonst fehlt dir eine Figur.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Was droht“ zeigt die eigene Drohung — 8 Karten (Sprache)
IDs: 9d44e3a80257, 2810b03105b4, e4c7e1f63909, 3824eacf4f54, ecbb5bf2ba29, 40de9b0b7f3f, 60a1a8c0758c, 633a1d510177
- Beispiel 9d44e3a80257 (5.Lc4): Danach drohst du 6.Dd5 mit Angriff auf f7 und den Springer e4.
- Beispiel 2810b03105b4 (5.Sxe5): Du drohst 6.Dh5+ und gewinnst die Qualität (Turm gegen Figur).
- Beispiel e4c7e1f63909 (6.Sxe5): Danach drohst du 7.Dh5+ und gewinnst einen Bauern.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 2 Karten (Floskel)
IDs: 0a5a61324204, 7ed2d4df5bb8
- Beispiel 0a5a61324204 (9.Lf4): 9.Lf4 entwickelt den Läufer und kontrolliert das Feld e5.
- Beispiel 7ed2d4df5bb8 (9.Lf4): Auf 8…d6 entwickelst du mit 9.Lf4 den Läufer und kontrollierst das Feld e5.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### „gewinnst Material“ / „bald matt“ — 1 Karten (Floskel)
IDs: 2a74f5399482
- Beispiel 2a74f5399482 (8.Db3): Sonst droht Schwarz 8…Lxa4 und gewinnt Material.
- Vorschlag: Konkret: welche Figur, mit welchem Zug.
Ausformuliert (alt → neu):
- d5a2163575ca (italian-game-white, 5.Sh4) | alt: „Du drohst 6.Dh5+ und setzt bald matt.“ | neu: „Du drohst 6.Dh5+ mit Mattangriff.“
- 8205e2b074e7 (caro-kann-defense-advance-variation-white, 10.b4) | alt: „Schwarz droht sonst 10…Lxe3 und gewinnt Material.“ | neu: „Sonst nimmt 10…Lxe3 deinen Läufer.“
- 9c4d5929b012 (italian-game-black, 10…Se7) | alt: „Sonst droht 11.dxc6, und Weiß gewinnt Material.“ | neu: „Sonst nimmt 11.dxc6 deinen Springer.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 12 Karten (Alternative fehlt)
IDs: 9531bd6eefcc, 5952faf40284, f7a632cf8d8e, 9d44e3a80257, 58a7446cfa06, 24d661b3feae, 8aa3275220c4, 5e45012af349, 950ce7391e93, 65057c43e76a, 7f412d5738b1, 526362f4510a
- Beispiel 9531bd6eefcc (5.Le3): 5.Sxc6 (52 %) +0.27 (Kartenzug +0.27)
- Beispiel 5952faf40284 (5.Sc3): 5.Lxc6 (19 %) +0.82, 5.d5 (28 %) +0.57 (Kartenzug +0.55)
- Beispiel f7a632cf8d8e (5.Sxc6): 5.Sc3 (31 %) +0.14 (Kartenzug +0.11)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 30 Karten (Alternative fehlt)
IDs: 8a9424fa5571, b6fff59e164c, 7625bc214e32, 9cdffae2346a, e60873d178c2, b8a7ef453168, e4c7e1f63909, 7f9c138a8797, ced5e492bcbd, 367a2e7d11df, 2a74f5399482, 1d938d6002d4, 3824eacf4f54, 0a5a61324204, b7d7dccc9610, 60a1a8c0758c, ac57fe897f8f, 54cd4002f90e, 2e6006c45522, 1b0b89cb9687, 526362f4510a, adde97ae97b2, 36251b15f111, c272ce2c2837, 420d5f4af885, 885b33c4a5f3, 7ed2d4df5bb8, 2365db8e9ab7, 3a9a5d2105a9, 136e9d4fff1f
- Beispiel 8a9424fa5571 (5.Lxc6+): 5.La4 (34 % spielen das) +0.12 (Kartenzug +1.90)
- Beispiel b6fff59e164c (6.Sxc6): 6.Sc3 (26 % spielen das) +0.48 (Kartenzug +6.96)
- Beispiel 7625bc214e32 (7.Dd5): 7.Dxg7 (25 % spielen das) +2.16 (Kartenzug +3.66)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 43 Karten (Alternative fehlt)
IDs: 9531bd6eefcc, 5952faf40284, 8a9424fa5571, 9d44e3a80257, 546d79b9341b, b6fff59e164c, acbf2d93aee4, 7625bc214e32, e60873d178c2, 600162614eac, 3aeb4865acef, b7d7dccc9610, 60a1a8c0758c, 15bff498ad16, 365fec136c9d, cd89299bcfe9, 58a7446cfa06, 8aa3275220c4, ac57fe897f8f, 4fd6a95c5ea7, bbca3f2d06f0, 6a232a937e38, 5e45012af349, 54cd4002f90e, 2e6006c45522, 950ce7391e93, 65057c43e76a, 0678f7f02da6, 4697430ef7e0, 7f412d5738b1, 526362f4510a, adde97ae97b2, 788befde22b0, 2114ed4892c6, 3f0211f92cbe, 36251b15f111, bcb48d483ede, c272ce2c2837, 9f1f303dce2f, 420d5f4af885, 885b33c4a5f3, 9a5ad5c8463a, 50e437248c7b
- Beispiel 9531bd6eefcc (5.Le3): 5.Le3 deckt den Springer d4, den Läufer c5 und Springer c6 angreifen.
- Beispiel 5952faf40284 (5.Sc3): 5.Sc3 entwickelt den Springer und deckt e4.
- Beispiel 8a9424fa5571 (5.Lxc6+): 5.Lxc6+ tauscht den Springer, der e5 deckt.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
