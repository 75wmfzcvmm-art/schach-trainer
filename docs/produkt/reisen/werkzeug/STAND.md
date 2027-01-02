# Übergabe Reisen, Stand 2026-12-15
Werkzeuge (aus diesem Ordner aufrufen). Einmal vorher hier: npm install @playwright/test && npx playwright install chromium
- render.cjs ../orte-X.js bild.png   alle Orte einer Datei, Tag und Nacht
- ort.cjs ../orte-X.js name bild.png   ein Ort groß
- karten.cjs bild.png light reise-id:karten ...   ganze Karten
- lauf.cjs   lädt alle Reisen, meldet Fehler
- bedien.cjs [ordner]   NEU: Bedientest aller Reisen bei 390 und 320 px, mit und ohne „Bewegung reduzieren“, hell und dunkel (Schilder im Bild, keine Überlappung, Ziele ≥ 44 px, Blatt öffnet und schließt)
stil.txt: Zeichenregeln. kritik/<datei>: Auftrag je Ort. vorbilder/: Qualitätsmaßstab. ../vorschau/: aktuelle Bilder aller Dateien und Karten.

## Fertig
Alle 30 Reisen sind gezeichnet.
- Schon vorher gut: Italienisch Weiß/Schwarz, London, Skandinavisch, sizilien-a, sizilien-b, mittelalter, schottland.
- 2026-12-15 neu gezeichnet: avignon, arles, bauerHausboot; marseille, bauerRad; etretat, saintmalo, rouen, montsaintmichel; rosentor, kristall, seerosen, damenschloss, dameKutsche; alle Orte und Reisenden in maerchen, eis, slawisch; duernstein, hallstatt, salzburg, riesenrad; agra, jaipur, jodhpur, koenigZug; palermo, cefalu. taormina ohne eckigen Hintergrund.
- Karten aller 12 neuen Reisen angesehen (hell, dunkel, unterwegs). lauf.cjs und bedien.cjs ohne Befund.
- reise.css: Routenfarben aller Welten auf ≥ 4,5:1 zu beiden Landfarben, Highlands mit eigener Route, Eis-Skizze bei Tag dunkler.
- konzept.md und themen.md um die neuen Reisen und Farbwelten ergänzt.

- 2027-01-02: 14 neue Reisen mit 42 Orten und 13 neuen Reisenden (`reisen-neu.js`), hell und dunkel angesehen.

## Offen
- Reisen ohne eigene Welt zeichnen die Route in --foam: bei Tag nur 1,5:1, bei Nacht 2,3:1 (betrifft auch Italienisch/London, deshalb nicht geändert, Entscheidung nötig).
- Kleinere Schwächen, optional: Marseille-Segel verdecken Häuser stark; Dürnstein-Turm nachts ganz gelb (win); Salzburger Festung eher Block; Ljubljana-Hügel verdeckt; Eispalast bei Tag sehr hell auf hellem Land.
