# kings-indian-defense-black
Karten: 69 · Einzelbefunde von Hand: 3 · Engine-Treffer: 2

Alle Bewertungen: Stockfish, Tiefe 13, Bauern aus Sicht der Seite am Zug (nachgeprüfte Fälle: Tiefe steht dabei).

## Einzelbefunde (gelesen)
- 03e96f8a1a02 | 8…Sg4 | falsch (caution) | alt: „8…Sh5? sieht verlockend aus, aber nach 9.h3 hat Weiß das bessere Spiel.“ | neu: 8…Sh5? 9.h3 – dein Vorteil ist weg. | Beleg: Engine Tiefe 20: 8...Sh5 9. h3 f5 10. exf6 Sxf6 11. Sc3 c5 = -0.11; der Gegner steht nicht besser
- 6f4e2ae87a40 | 5…O-O | Floskel (why) | alt: „5…0-0 bringt den König in Sicherheit und den Turm ins Spiel.“ | neu: 5…0-0 macht den König sicher, dann folgt d6 oder c5.
- 5411fa8bf594 | 5…O-O | Floskel (why) | alt: „5…0-0 bringt den König in Sicherheit.“ | neu: 5…0-0 macht den König sicher, danach kommt e5.

## Engine-Treffer (Urteile und Züge)
- 03e96f8a1a02 | 8…Sg4 | Urteil in „Vorsicht“ passt nicht zur Engine | 8…Sh5? sieht verlockend aus, aber nach 9.h3 hat Weiß das bessere Spiel. — „das bessere Spiel“ für den Gegner passt nicht: 8…Sh5 -0.21, Kartenzug +1.63 (beste 8…Sg4 +1.63) | Nachprüfung: Tiefe 20: Kartenzug 8...Sg4 9. Lf4 Sc6 10. Se3 = +1.55, beste 8...Sg4 9. Lf4 Sc6 10. Se3 = +1.49 | genannter Zug 8...Sh5 9. h3 f5 10. exf6 Sxf6 11. Sc3 c5 = -11
- f63068bc9521 | 6…e5 | Kartenzug nicht der beste (über 0,50 schlechter, Tiefe 20) – Text verschweigt den stärkeren Zug | Kartenzug 6…e5 -0.54, besser 6…Sg4 +0.66 (der erklärte Zug) | Nachprüfung: Tiefe 20: Kartenzug 6...e5 7. d5 Sg4 8. Ld2 = -0.54, beste 6...Sg4 7. Dd2 Sxe3 8. Dxe3 = +0.57

## Massenhafte Mängel
### „Nicht verwechseln“ als Stellungsvergleich — 2 Karten (zu lang / zwei Gedanken)
IDs: 2fccee24f505, 10290367c999
- Beispiel 2fccee24f505 (6…dxe5): Steht der weiße Bauer auf f4 statt auf f2 und dein Springer auf d7 statt auf f6, ist 7…c5 richtig. Spielst du hier gleich c5, kommt 7.exf6! und du verlierst eine Figur.
- Beispiel 10290367c999 (6…Sfd7): Steht der weiße Springer auf f3 statt auf g1 und dein Springer schon auf d7, ist 7…c5 richtig. Spielst du hier gleich c5, kommt 7.exf6! und du verlierst eine Figur.
- Vorschlag: Streichen. Stattdessen den Fehlzug direkt nennen, z. B. „6.Sf3? Dann …“.
Ausformuliert (alt → neu):
- 642db8034556 (italian-game-black, 10…O-O) | alt: „Steht der weiße Läufer noch auf c4 und dein Bauer auf d7, ist d5 richtig, nicht 0-0.“ | neu: „(streichen)“
- 7e0c351ccb98 (scandinavian-defense-black, 4…Sc6) | alt: „Steht der weiße Springer schon auf c3 und dein Springer auf c6, ist dort 5…Dd7 richtig. Spielst du das hier, dann hat nach 5.d4 Weiß das bessere Spiel.“ | neu: „(streichen)“
- 01efc4f4b021 (sicilian-defense-alapin-variation-white, 6.d6) | alt: „Steht der schwarze Springer auf c6 statt auf e7 und dein Bauer auf d6 statt auf d5, ist 7.De2+ richtig.“ | neu: „(streichen)“
### „Nicht verwechseln“ handelt nur vom anderen Gegnerzug — 43 Karten (Alternative fehlt)
IDs: e443ef6899ae, 970f3bb170ba, e3cb8e9bc8c7, e540106b6c92, 84281207644e, 6906f041c9f1, 2f1383250e9b, f63068bc9521, 7b49476214b6, e90ff707aa5a, 1eb4e16d1219, e797e300b418, 36b208fdd124, fbee31b5e534, aa3f26248840, cc03ad761101, b5d980eed397, 14ea1c6773ab, 593b88821a4c, 3620570bdebf, 83490429f1b5, 57010c5e786e, d91561b948e6, ada9ad5a4415, 7a76e563d4ad, 6ebb00a87c1d, ace10631b729, be129f6a2c19, 8feff278ebd5, 24de393a761f, 5948cf5c86c3, 47addde9536a, d0b15b2d467b, 7b7d680718fe, 65072c7cb960, 9b4a73c3b7fb, 7ba5ade00f89, 878ebf7281d5, 08f23b5dbea0, f9d30743101e, e5600f380464, 70d61b0cca5b, cb372e3b3904
- Beispiel e443ef6899ae (5…c5): Nach 5.e3 spielst du dagegen 5…d6.
- Beispiel 970f3bb170ba (5…Lxf6): Nach 5.Dd2 spielst du dagegen 5…c5.
- Beispiel e3cb8e9bc8c7 (5…d6): Den Zug 5…d6 spielst du auch nach 5.e3.
- Vorschlag: Behalten nur als eigener letzter Klick; ersetzt nicht die Alternative zum eigenen Zug.
### why mit angehängtem „nach(dem) …“ — 1 Karten (zu lang / zwei Gedanken)
IDs: 5f2d895082fb
- Beispiel 5f2d895082fb (7…Dxd1+): 7…Dxd1+ tauscht die Damen, nachdem Weiß mit 7.dxe5 auf e5 geschlagen hat.
- Vorschlag: Nachsatz streichen; why endet nach dem Grund.
Ausformuliert (alt → neu):
- 0252b5bc9956 (italian-game-white, 5.c3) | alt: „5.c3 deckt den Bauern d4, nachdem 4…Lg4 den Springer f3 an die Dame d1 gefesselt hat.“ | neu: „5.c3 stützt d4.“
- 9e8fa996161f (french-defense-advance-variation-white, 5.c3) | alt: „5.c3 deckt den Bauern d4, nachdem 4…Sge7 den Bauern d5 zusätzlich deckt.“ | neu: „5.c3 stützt d4.“
- 5f2d895082fb (kings-indian-defense-black, 7…Dxd1+) | alt: „7…Dxd1+ tauscht die Damen, nachdem Weiß mit 7.dxe5 auf e5 geschlagen hat.“ | neu: „7…Dxd1+ tauscht die Damen.“
### „Vorsicht“ nennt nur ein Urteil, keinen Grund — 4 Karten (Zug nicht begründet)
IDs: dada4e5b35c9, 5f2d895082fb, 2bdab78a628e, 03e96f8a1a02
- Beispiel dada4e5b35c9 (6…Dxd1+): 6…Sg4? sieht verlockend aus, aber nach 7.Dxd8+ hat Weiß das bessere Spiel.
- Beispiel 5f2d895082fb (7…Dxd1+): 7…Sfd7? sieht verlockend aus, aber nach 8.e6 ist dein Vorteil weg.
- Beispiel 2bdab78a628e (7…c5): 7…e6? sieht verlockend aus, aber nach 8.h4 steht Weiß klar besser.
- Vorschlag: Widerlegung nennen: „5.Sf3? 5…Sxf3+ tauscht deinen Angreifer.“
Ausformuliert (alt → neu):
- 55a7c4024539 (sicilian-defense-black, 6…Sxe4) | alt: „6…d5? sieht gut aus, aber nach 7.Lb5+ ist dein Vorteil weg.“ | neu: „6…d5? 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.e5 – du gewinnst nichts.“
- 23626264d536 (sicilian-defense-alapin-variation-white, 7.Dh5) | alt: „7.Lxd5 sieht verlockend aus, doch nach 7…Dxd5 steht Schwarz klar besser.“ | neu: „7.Lxd5? 7…Dxd5 – dein Angriff ist vorbei.“
- 2f193c487d6a (queens-gambit-declined-black, 5…a5) | alt: „5…bxc5? sieht verlockend aus, aber nach 6.bxc5 hat Weiß das bessere Spiel.“ | neu: „5…bxc5? 6.bxc5 – dein Angriff auf b4 ist weg.“
### why beschreibt nur (entwickelt / kontrolliert / macht Rochade frei / besetzt Mitte) — 7 Karten (Floskel)
IDs: 40d76b7ff595, e797e300b418, 36b208fdd124, d91561b948e6, ada9ad5a4415, 878ebf7281d5, f9d30743101e
- Beispiel 40d76b7ff595 (5…d6): 5…d6 kontrolliert e5 und bereitet deinen Vorstoß dort vor.
- Beispiel e797e300b418 (6…Sbd7): Nach 6.Ld3 entwickelt 6…Sbd7 deinen Springer und kontrolliert e5.
- Beispiel 36b208fdd124 (7…Sc6): Nach 7.Le3 entwickelt 7…Sc6 deinen Springer und kontrolliert e5.
- Vorschlag: Zweck nennen: statt „entwickelt den Springer und kontrolliert d4 und e5“ z. B. „3…Sc6 deckt e5 und hält Weiß von d4 ab.“ (je Stellung prüfen)
Ausformuliert (alt → neu):
- 27f3b0b3d8f0 (french-defense-black, 3…c5) | alt: „3…c5 kontrolliert d4, von wo aus Weiß den Bauern e5 stützen will.“ | neu: „3…c5! Greif d4 an, bevor Weiß e5 stützt.“
- 16b842e012ed (sicilian-defense-black, 3…Sc6) | alt: „3…Sc6 entwickelt den Springer und kontrolliert d4 und e5.“ | neu: „3…Sc6 deckt d4: Weiß kann die Mitte nicht sofort öffnen.“
- 6a47da298dbb (caro-kann-defense-advance-variation-white, 4.Ld2) | alt: „4.Ld2 entwickelt den Läufer.“ | neu: „4.Ld2 geht; stärker ist 4.Sf3.“
### Gleich guter Zug (Engine, höchstens 0,30 schlechter) wird nirgends erwähnt — 32 Karten (Alternative fehlt)
IDs: 6f4e2ae87a40, 022dba05e609, dbf37c4d6735, 5411fa8bf594, 2fb3ea5eebd0, 0b53916057d1, 40d76b7ff595, 2294e32d1703, e443ef6899ae, e540106b6c92, 84281207644e, 2f1383250e9b, f63068bc9521, 7b49476214b6, e90ff707aa5a, 1eb4e16d1219, fbee31b5e534, cc03ad761101, b5d980eed397, 593b88821a4c, 83490429f1b5, 57010c5e786e, ada9ad5a4415, 7a76e563d4ad, 6ebb00a87c1d, 8feff278ebd5, d0b15b2d467b, 7b7d680718fe, 9b4a73c3b7fb, 7ba5ade00f89, 878ebf7281d5, 08f23b5dbea0
- Beispiel 6f4e2ae87a40 (5…O-O): 5…h6 (10 %) -0.36, 5…Sbd7 (11 %) -0.53 (Kartenzug -0.44)
- Beispiel 022dba05e609 (5…d6): 5…h6 (11 %) -0.12 (Kartenzug -0.22)
- Beispiel dbf37c4d6735 (5…c5): 5…d5 (13 %) +0.02, 5…d6 (59 %) -0.20 (Kartenzug -0.37)
- Vorschlag: Ein Klick: „X geht auch.“ bzw. „X ist gleich gut – wir spielen Y, weil …“.
Ausformuliert (alt → neu):
- e711f7d91f25 (caro-kann-defense-advance-variation-white, 8.Sc3) | alt: „Gegen 7…Se7 spielst du 8.Sc3: Der Zug erhöht den Druck auf d5 und entwickelt den Springer.“ | neu: why bleibt, zusätzlicher Klick: „Und 8.dxc5? Geht auch.“
- 474856fb3245 (sicilian-defense-black, 4…Sc6) | alt: „Gegen 4.Dxd4 greift 4…Sc6 die Dame an und deckt den Bauern a7.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Sf6? Geht auch.“
- 92fc34da515b (italian-game-black, 6…a6) | alt: „Gegen 6.h3 nimmt 6…a6 dem Läufer c4 das Feld b5.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…h6? Geht auch.“
### Beliebter Fehlzug (≥15 % bei Lichess, ≥1,00 schlechter) wird nicht erklärt — 3 Karten (Alternative fehlt)
IDs: dada4e5b35c9, dd15b2065d45, 71e952fd403a
- Beispiel dada4e5b35c9 (6…Dxd1+): 6…Sfd7 (25 % spielen das) -0.46 (Kartenzug +0.75)
- Beispiel dd15b2065d45 (6…Dxd1+): 6…Sfd7 (25 % spielen das) -0.46 (Kartenzug +0.75)
- Beispiel 71e952fd403a (7…Dxd1+): 7…Sfd7 (18 % spielen das) +0.02 (Kartenzug +1.58)
- Vorschlag: Ein Klick: „X? scheitert an Y.“
Ausformuliert (alt → neu):
- 96fd438acfc3 (italian-game-white, 7.Lxf7+) | alt: „7.Lxf7+ schlägt den Bauern f7 und kontrolliert d5.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Sxe5? 7…Sxc4 8.Sxc4 – nur ein Tausch, dein Vorteil ist weg.“
- 231066bfea3a (italian-game-black, 6…d5) | alt: „6…d5 greift den Läufer c4 an und bereitet 7…Se4 vor.“ | neu: why bleibt, zusätzlicher Klick: „Und 6…De7? 7.cxd4 greift deinen Läufer c5 an.“
- 22426dc1e239 (slav-defense-black, 7…b5) | alt: „7…b5 deckt deinen Bauern c4.“ | neu: why bleibt, zusätzlicher Klick: „Und 7…g5? 8.Lg3 b5 9.Se5 – Weiß steht besser.“
### Zum erklärten Zug wird überhaupt kein anderer eigener Zug genannt — 26 Karten (Alternative fehlt)
IDs: 6f4e2ae87a40, 834e3b915f57, dbf37c4d6735, 5411fa8bf594, 32da6b751571, dd15b2065d45, 1d88e230c753, e443ef6899ae, e540106b6c92, 84281207644e, 2f1383250e9b, f63068bc9521, 7b49476214b6, 1eb4e16d1219, aa3f26248840, cc03ad761101, 593b88821a4c, 3620570bdebf, 7a76e563d4ad, 24de393a761f, 47addde9536a, d0b15b2d467b, 7b7d680718fe, 7ba5ade00f89, 70d61b0cca5b, 71e952fd403a
- Beispiel 6f4e2ae87a40 (5…O-O): 5…0-0 bringt den König in Sicherheit und den Turm ins Spiel.
- Beispiel 834e3b915f57 (5…O-O): 5…0-0 bringt den König in Sicherheit, bevor du d4 angreifst.
- Beispiel dbf37c4d6735 (5…c5): 5…c5 greift den Bauern d4 an.
- Vorschlag: Ein Klick „Und X?“ ergänzen.
Ausformuliert (alt → neu):
- ff43be45c0df (queens-gambit-white, 7.Lh4) | alt: „7.Lh4 bringt den Läufer in Sicherheit, denn 6…h6 greift ihn an.“ | neu: why bleibt, zusätzlicher Klick: „Und 7.Lxf6? Geht auch.“
- d5ca8755fe0c (sicilian-defense-alapin-variation-white, 4.Le3) | alt: „Auf 3…Sc6 antwortest du mit 4.Le3, das den Bauern d4 deckt und den Läufer entwickelt.“ | neu: why bleibt, zusätzlicher Klick: „Und 4.d5? Ist sogar stärker; 4.Le3 hält die Mitte.“
- 2b1a64c2808c (scandinavian-defense-black, 4…Dxd4) | alt: „4…Dxd4! Den Bauern deckte nur die Dame d1: Nach dem Damentausch hast du einen Bauern mehr.“ | neu: why bleibt, zusätzlicher Klick: „Und 4…Da5? 5.d5 jagt deinen Springer, du stehst schlechter.“
