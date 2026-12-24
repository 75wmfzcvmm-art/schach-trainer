# Korrektur zum Auftrag (gilt vor allem anderen)

Zwei Änderungen gegenüber der ersten Fassung:

1. **Variantennamen bleiben englisch.** Das Feld `name` ist der englische Name aus `daten/notes`,
   ohne den Eröffnungsnamen davor (aus „Scotch Game: Classical Variation“ wird „Classical Variation“). Nicht übersetzen.
   Die deutsche Erklärung in einem Satz steht in `worum`, die App zeigt sie direkt darunter.
2. **Italienisch mit Weiß gehört auch dazu.** Es sind 16 Dateien, nicht 15. Für `italian-game-white` gibt es das Muster
   in `muster/italienisch-weiss-entwurf.md` (schon mit englischen Überschriften).

`AUFTRAG.md` und `pruefen.mjs` in diesem Paket sind bereits angepasst. Falls du schon Dateien geschrieben hast,
passe `name` und `worum` an und lass `node pruefen.mjs` erneut laufen.
