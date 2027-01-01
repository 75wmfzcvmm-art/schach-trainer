# london-system-white
Karten: 61 · Einzelbefunde von Hand: 4 · Engine-Treffer: 0

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- 040ae725d2af | 5.Lxb8 | falsch (why) | alt: „5.Lxb8 nimmt den Springer b8 – nach 5…Dxb8 ziehst du mit 6.Lb5+ ins Schach.“ | neu: 5.Lxb8! Nach 5…Dxb8 gibt 6.Lb5+ Schach. | Beleg: 'ins Schach ziehen' heißt auf Deutsch: den eigenen König ins Schach stellen
- 040ae725d2af | 5.Lxb8 | falsch (mixup) | alt: „Steht dein Springer auf g1 statt auf f3 und der schwarze Bauer auf c7 statt auf c5, ist 4.Lg3 richtig. Spielst du das hier, dann hat nach 5…Sc6 Schwarz das bessere Spiel.“ | neu: 5.Lg3? 5…Db6 – dein Vorteil ist weg. | Beleg: Engine Tiefe 19: 5. Lg3 Db6 6. dxc5 Lxc5 7. a3 Sf6 = -0.14; der Gegner steht nicht besser
- 235183497680 | 4.Lxb8 | Zug nicht begründet (why) | alt: „4.Lxb8 tauscht deinen Läufer auf b8 ab.“ | neu: 4.Lxb8! Nach 4…Txb8 5.Lb5+ holst du d4 mit der Dame zurück.
- a7833550a65f | 4.c4 | Alternative fehlt (why) | alt: „4.c4 greift d5 an, während b7 ohne den Läufer c8 ungedeckt ist.“ | neu: 4.c4 greift d5 an. b7 ist schwach, weil Lc8 weg ist.

## Engine-Treffer (Urteile und Züge)

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 5 Karten (zu lang / zwei Gedanken)
IDs: 504bc54f4d8a, a7833550a65f, b54182036677, 1579fbbfda25, 040ae725d2af
- Beispiel 504bc54f4d8a (4.Sf3): Steht der schwarze Springer auf f6 statt auf c6, spielst du 4.c4.
- Beispiel a7833550a65f (4.c4): Steht der schwarze Springer auf c6 statt auf f6, spielst du 4.Sf3.
- Beispiel b54182036677 (5.Le2): Steht der schwarze Bauer auf g5 statt auf g7 und der schwarze Läufer auf c8 statt auf g4, ist 5.Lg3 richtig, nicht 5.Le2.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 39 Karten (Alternative fehlt)
IDs: 29dfd9a063b9, 3771915af354, eba04cbf318d, 4968b710acfb, 7c5a0c3aba5b, c824aef7d393, a0d385b6f6ad, 689d73b66d6d, 033010857c9a, c7cdade8e75c, 3344cfe7999b, 8dbc540782ea, 9c7e87df4f60, 637f99c3b835, a29a99a7039f, 0bd9f30721cb, 40943681da4d, 884a8fab795c, fc332b2c9346, b6f9f08deb3e, fc37fb3aad33, 8bbed94a0b88, 8137bf2b3080, fc346a7303e7, db2277c4bb79, b913bb51d7d7, 2feeb6c78351, 0e955516ed3d, 5b41731ee1fd, 33fcd093b699, f44045305c2d, 7bb93a52a2ca, 7e445ddc364e, f50a23ab1c51, b53880cc3b60, c3883e71a591, 52fd657239b8, 21d981b82f49, 752772ab08be
- Beispiel 29dfd9a063b9 (4.c4): Nach 3…e6 spielst du dagegen 4.Sf3.
- Beispiel 3771915af354 (5.Ld3): Nach 4…Sf6 spielst du dagegen 5.Lb5.
- Beispiel eba04cbf318d (5.c4): Nach 4…Sf6 spielst du dagegen 5.Lb5.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### Schachtelsatz „Auf/Gegen X antwortest du mit Y, das …“ — 1 Karten (Sprache)
IDs: 3771915af354
- Beispiel 3771915af354 (5.Ld3): Gegen 4…f6 entwickelt 5.Ld3 den Läufer und greift den Läufer f5 an.
- Vorschlag: Kurz: „4.Ld3 deckt e4.“ (Gegnerzug steht schon in der Zugfolge.)
Ausformuliert (alt → neu):
- 24c950140214 (sicilian-defense-alapin-variation-white, 5.Sf3) | alt: „Auf 4…Sc6 antwortest du mit 5.Sf3, das den Bauern d4 deckt und den Springer entwickelt.“ | neu: „5.Sf3 deckt d4.“
- 854fce317f6d (slav-defense-black, 6…dxc4) | alt: „Gegen 6.Ld3 schlägst du mit 6…dxc4 und tauschst auf c4 ab.“ | neu: „6…dxc4! Der Läufer f1 muss ein zweites Mal ziehen.“
- 55e434f6bbbf (caro-kann-defense-black, 5…Sf6) | alt: „Gegen 5.Sf3 spielst du 5…Sf6: Das entwickelt den Springer und deckt den Bauern d5 zusätzlich.“ | neu: „5…Sf6 deckt d5.“
### why mit angehängtem „nach(dem) …“ — 2 Karten (zu lang / zwei Gedanken)
IDs: 29dfd9a063b9, 52fd657239b8
- Beispiel 29dfd9a063b9 (4.c4): 4.c4 greift den Bauern d5 an, nachdem Schwarz 3…a6 gespielt hat.
- Beispiel 52fd657239b8 (6.c3): 6.c3 deckt den Bauern d4, nachdem 5…Lh5 den Läufer in Sicherheit gebracht hat.
- Vorschlag: Nachsatz streichen; why endet nach dem Grund.
Ausformuliert (alt → neu):
- 0252b5bc9956 (italian-game-white, 5.c3) | alt: „5.c3 deckt den Bauern d4, nachdem 4…Lg4 den Springer f3 an die Dame d1 gefesselt hat.“ | neu: „5.c3 stützt d4.“
- 9e8fa996161f (french-defense-advance-variation-white, 5.c3) | alt: „5.c3 deckt den Bauern d4, nachdem 4…Sge7 den Bauern d5 zusätzlich deckt.“ | neu: „5.c3 stützt d4.“
- 5f2d895082fb (kings-indian-defense-black, 7…Dxd1+) | alt: „7…Dxd1+ tauscht die Damen, nachdem Weiß mit 7.dxe5 auf e5 geschlagen hat.“ | neu: „7…Dxd1+ tauscht die Damen.“
### „Sonst fehlt dir ein Bauer/eine Figur“ beim Zurückschlagen — 2 Karten (Floskel)
IDs: 0e955516ed3d, 7bb93a52a2ca
- Beispiel 0e955516ed3d (5.hxg3): 5.hxg3 schlägt den Läufer zurück, sonst fehlt dir eine Figur.
- Beispiel 7bb93a52a2ca (6.Dxf3): 6.Dxf3 schlägt zurück, sonst fehlt dir eine Figur.
- Vorschlag: Nur sagen, womit man zurückschlägt und warum: „Mit dem e-Bauern: Dein Läufer c8 bleibt frei.“
Ausformuliert (alt → neu):
- d42e1bff66ba (caro-kann-defense-advance-variation-white, 10.cxb4) | alt: „Gegen 9…Lxb4 spielst du 10.cxb4: Der Zug schlägt zurück, sonst fehlt dir ein Bauer.“ | neu: „10.cxb4 holt den Läufer.“
- 91f12d6a239f (slav-defense-black, 6…exd5) | alt: „Nach 6.cxd5 schlägst du mit 6…exd5 zurück und besetzt das Zentrum.“ | neu: „6…exd5! Dein Läufer c8 wird frei.“
- ccc00475a880 (queens-gambit-white, 5.bxc3) | alt: „5.bxc3 schlägt zurück, sonst fehlt dir eine Figur.“ | neu: „5.bxc3 holt die Figur zurück.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 1 Karten (Zug nicht begründet)
IDs: aa1266d45f90
- Beispiel aa1266d45f90 (6.Sxe5): 6.Lg3? sieht verlockend aus, aber nach 6…e4 ist dein Vorteil weg.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### „Was droht“ zeigt die eigene Drohung — 1 Karten (Sprache)
IDs: aa1266d45f90
- Beispiel aa1266d45f90 (6.Sxe5): Danach drohst du 7.Lb5 und fesselst den Springer c6.
- Vorschlag: Nach „Das bringt“ verschieben; „Was droht“ nur für den Gegner.
Ausformuliert (alt → neu):
- 8e2b03ab5312 (vienna-game-white, 4.Sxe5) | alt: „“ | neu: „Danach droht 5.Lc4 mit Angriff auf f7.“
- daee0e8721ef (sicilian-defense-alapin-variation-white, 6.Sf3) | alt: „“ | neu: „Danach drohst du 7.f5.“
- 3824eacf4f54 (scotch-game-white, 9.e5) | alt: „“ | neu: „Danach drohst du 10.exf6.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 11 Karten (Floskel)
IDs: 504bc54f4d8a, c1939977a382, 336413fd84a1, 28ead8d812b8, 80d7e3d56dce, ca902152fd7f, 3344cfe7999b, 637f99c3b835, 0bd9f30721cb, 40943681da4d, 33fcd093b699
- Beispiel 504bc54f4d8a (4.Sf3): 4.Sf3 entwickelt den Springer und kontrolliert e5.
- Beispiel c1939977a382 (4.Sf3): 4.Sf3 entwickelt den Springer und kontrolliert e5.
- Beispiel 336413fd84a1 (4.Sf3): 4.Sf3 entwickelt den Springer und kontrolliert e5.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 33 Karten (Alternative fehlt)
IDs: 504bc54f4d8a, 9509739c24e5, cc3836732fcd, a7833550a65f, 7998ad9a8665, e6f51976c064, 7115dff9f371, 336413fd84a1, 28ead8d812b8, 80d7e3d56dce, e054b70d7b07, 29dfd9a063b9, 3771915af354, eba04cbf318d, a0d385b6f6ad, 033010857c9a, c7cdade8e75c, 3344cfe7999b, 8dbc540782ea, 637f99c3b835, a29a99a7039f, 0bd9f30721cb, 884a8fab795c, fc332b2c9346, 8bbed94a0b88, fc346a7303e7, b913bb51d7d7, 5b41731ee1fd, 33fcd093b699, f44045305c2d, 52fd657239b8, 21d981b82f49, 752772ab08be
- Beispiel 504bc54f4d8a (4.Sf3): 4.c4 (11 %) +0.49, 4.Ld3 (18 %) +0.25 (Kartenzug +0.30)
- Beispiel 9509739c24e5 (4.Sf3): 4.Ld3 (13 %) +0.92 (Kartenzug +0.76)
- Beispiel cc3836732fcd (4.Sf3): 4.c3 (12 %) +0.14 (Kartenzug +0.24)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 2 Karten (Alternative fehlt)
IDs: b54182036677, 4968b710acfb
- Beispiel b54182036677 (5.Le2): 5.Sbd2 (21 % spielen das) -0.49 (Kartenzug +0.87)
- Beispiel 4968b710acfb (5.Le2): 5.Sbd2 (21 % spielen das) -0.49 (Kartenzug +0.87)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 45 Karten (Alternative fehlt)
IDs: 504bc54f4d8a, 9509739c24e5, 4ea078887fe7, cc3836732fcd, a7833550a65f, 7998ad9a8665, c1939977a382, 7115dff9f371, 336413fd84a1, 28ead8d812b8, f6b7cd4be2eb, 80d7e3d56dce, 3f524c37b9fc, ca902152fd7f, e054b70d7b07, 29dfd9a063b9, 3771915af354, eba04cbf318d, 4968b710acfb, c824aef7d393, a0d385b6f6ad, 689d73b66d6d, 033010857c9a, 8dbc540782ea, 9c7e87df4f60, a29a99a7039f, 40943681da4d, 884a8fab795c, fc332b2c9346, b6f9f08deb3e, fc37fb3aad33, 8bbed94a0b88, 8137bf2b3080, fc346a7303e7, db2277c4bb79, 5b41731ee1fd, 33fcd093b699, f44045305c2d, 7e445ddc364e, f50a23ab1c51, b53880cc3b60, c3883e71a591, 52fd657239b8, 21d981b82f49, 752772ab08be
- Beispiel 504bc54f4d8a (4.Sf3): 4.Sf3 entwickelt den Springer und kontrolliert e5.
- Beispiel 9509739c24e5 (4.Sf3): 4.Sf3 entwickelt den Springer und hält e5 unter Kontrolle.
- Beispiel 4ea078887fe7 (4.Sf3): 4.Sf3 entwickelt den Springer, denn 3…a6 greift nichts an.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
