# Konzept: Eröffnungs-Reisen

Stand: 2026-12-13, Verhältnis zum Weg, Stil und Orte von Tobias freigegeben. Entwurf: `italienisch.html` (Italienisch Weiß, Italienisch Schwarz, London und Skandinavisch umschaltbar), Themen und Baukasten: `themen.md`.

## Idee
Jede Eröffnung ist eine Reise. Die Landkarte ist am Anfang nur eine blaue Skizze. Mit jeder gelernten Karte fährt deine Schachfigur ein Stück weiter, und wo sie ankommt, wird der Ort farbig. Wer Italienisch gelernt hat, hat sich seine Italienkarte selbst ausgemalt.

## Drei Stufen je Reise (Tobias, 2026-12-29, für alle)
Erst kurze Linien, dann dieselben tiefer: Grundzüge, Varianten, Tiefe. Jede Stufe endet an einem Ort. Die nächste öffnet, wenn alle Karten der Stufe gesehen und 80 % zuletzt richtig waren. Bei neuen Linien spielt das Brett den bekannten Anfang vor; beim Wiederholen kommt die ganze Linie. Erreichte Orte bleiben.

Je Stufe: Zahl der Grundkarten, dann die Orte und nach wie vielen Karten sie erreicht sind. Grenzen je Eröffnung: `LEVELS` in `generator/config.py`.

| Reise | 1 Grundzüge | 2 Varianten | 3 Tiefe |
|---|---|---|---|
| Italienische Partie (Weiß) | 18: Venedig 9, Portofino 18 | 43: Cinque Terre 40, Pisa 61 | 65: Elba 91, Rom 120 |
| Sizilianisch: Alapin (Weiß) | 18: Trapani 9, Agrigent 18 | 42: Ragusa 39, Noto 60 | 47: Syrakus 81, Catania 102 |
| Französisch: Vorstoß (Weiß) | 13: Lyon 13 | 33: Avignon 30, Arles 46 | 42: Marseille 65, Nizza 84 |
| Caro-Kann: Vorstoß (Weiß) | 10: Bauerndorf 5, Alte Mühle 10 | 48: Marktstadt 34, Turnierplatz 58 | 61: Klosterbibliothek 86, Königsburg 114 |
| London-System (Weiß) | 18: Greenwich 18 | 21: Tower Bridge 39 | 37: Big Ben 73 |
| Damengambit (Weiß) | 21: Rosentor 21 | 28: Seerosensee 35, Heckenlabyrinth 49 | 63: Kristallgrotte 78, Damenschloss 107 |
| Schottische Partie (Weiß) | 12: Edinburgh 6, Stirling 12 | 51: Glencoe 38, Glenfinnan 63 | 58: Eilean Donan 89, Isle of Skye 115 |
| Wiener Partie (Weiß) | 16: Wiener Riesenrad 16 | 49: Schönbrunn 41, Dürnstein 65 | 27: Hallstatt 77, Salzburg 88 |
| Caro-Kann-Verteidigung (Schwarz) | 24: Pilzdorf 24 | 16: Zauberwald 40 | 45: Drachenberg 61, Wolkenschloss 81 |
| Slawische Verteidigung (Schwarz) | 23: Prag 23 | 41: Krakau 44, Hohe Tatra 64 | 39: Ljubljana 81, Bled 98 |
| Sizilianische Verteidigung (Schwarz) | 19: Palermo 19 | 34: Cefalù 53 | 29: Taormina 66, Ätna 78 |
| Französische Verteidigung (Schwarz) | 15: Paris 15 | 35: Rouen 33, Étretat 50 | 39: Mont-Saint-Michel 68, Saint-Malo 85 |
| Skandinavische Verteidigung (Schwarz) | 24: Stockholm 24 | 36: Bergen 42, Geirangerfjord 60 | 25: Lofoten 71, Nordkap 81 |
| Italienische Partie (Schwarz) | 21: Neapel 11, Capri 21 | 32: Amalfi 37, Matera 53 | 74: Alberobello 87, Polignano a Mare 121 |
| Abgelehntes Damengambit (Schwarz) | 16: Eiswald 16 | 17: Frostdorf 33 | 36: Eispalast 66 |
| Königsindische Verteidigung (Schwarz) | 17: Udaipur 17 | 33: Jodhpur 50 | 34: Jaipur 65, Agra 80 |
| Spanische Partie (Weiß) | 19: Madrid 19 | 17: Toledo 36 | 17: Sevilla 51 |
| Spanische Partie (Schwarz) | 16: Córdoba 16 | 14: Ronda 30 | 20: Granada 48 |
| Königsgambit (Weiß) | 25: Ritterlager 25 | 14: Zugbrücke 39 | 24: Thronsaal 60 |
| Wiener Gambit (Weiß) | 12: Stephansdom 12 | 10: Graz 22 | 20: Innsbruck 40 |
| Katalanische Eröffnung (Weiß) | 16: Barcelona 16 | 6: Tossa de Mar 22 | 28: Cadaqués 48 |
| Englische Eröffnung (Weiß) | 25: Stonehenge 25 | 11: Windsor 36 | 24: Dover 57 |
| Königsindischer Angriff (Weiß) | 25: Mumbai 25 | 16: Hampi 41 | 13: Kerala 52 |
| Russische Verteidigung (Schwarz) | 18: Sankt Petersburg 18 | 8: Moskau 26 | 27: Baikalsee 51 |
| Philidor-Verteidigung (Schwarz) | 20: Dreux 20 | 15: Versailles 35 | 14: Café de la Régence 47 |
| Pirc-Verteidigung (Schwarz) | 21: Idrija 21 | 16: Burg Predjama 37 | 16: Piran 51 |
| Aljechin-Verteidigung (Schwarz) | 25: Budapest 25 | 12: Buenos Aires 37 | 16: Lissabon 51 |
| Nimzowitsch-Indisch (Schwarz) | 25: Riga 25 | 15: Karlsbad 40 | 17: Kopenhagen 55 |
| Grünfeld-Indisch (Schwarz) | 21: Grünes Feld 21 | 16: Bergsee 37 | 17: Gipfelhütte 52 |
| Holländische Verteidigung (Schwarz) | 23: Amsterdam 23 | 11: Tulpenfelder 34 | 17: Kinderdijk 49 |

Die Italienkarte ist frei gezeichnet: Venedig liegt in Wirklichkeit am anderen Meer, deine Reihenfolge war wichtiger. Skandinavisch ist die erste Schneelandschaft, im dunklen Modus mit Nordlicht über dem Wasser.

## Regel für alle Eröffnungen
- Gezählt werden Grundkarten, die du einmal gesehen hast. Aufgerundet wird immer. Der letzte Ort liegt bei 95 %.
- Mit Stufen teilen sich die Orte einer Stufe deren Karten gleichmäßig (`LEVEL_PLACES`, `levelTargets` in `journey.ts`).
- Ohne Stufen (heute keine Eröffnung) und für alte Lernstände gelten die festen Anteile unten, ohne „Seltene Abzweigungen“.

| Orte | Anteile |
|---|---|
| 3 | 20, 55, 95 % |
| 4 | 12, 35, 63, 95 % |
| 5 | 10, 28, 48, 70, 95 % |
| 6 | 8, 20, 36, 54, 74, 95 % |

## Verhältnis zum heutigen Weg
**Entschieden von Tobias am 2026-12-13: Die Reise ersetzt die Kreise auf der Startseite, die Stationen bleiben im Hintergrund.** Eröffnungen ohne fertige Reise zeigen weiter die Kreise.

| Möglichkeit | Vorteil | Nachteil |
|---|---|---|
| **Anzeige ersetzen, Steuerung behalten (gewählt)** | Ein Fortschritt, ein Ziel. Training bleibt unverändert. | Einzelne Varianten sieht man erst nach Antippen eines Ortes. |
| Reise zusätzlich zu den Kreisen | Nichts fällt weg. | Zwei Fortschritte für dieselbe Sache verwirren. |
| Stationen ganz durch Orte ersetzen | Am einfachsten zu erklären. | Das Training müsste umgebaut werden. |

Antippen eines Ortes zeigt, welche Varianten auf der Etappe liegen.

## Zustände
| Zustand | Aussehen | Text |
|---|---|---|
| Erreicht | farbig, grüner Haken | „Erreicht“ |
| Sitzt | farbig, blauer Kreis | „Sitzt“ |
| Gemeistert | farbig, goldene Krone | „Gemeistert“ |
| Nächstes Ziel | Skizze, Schild mit goldenem Rand | „noch 9 Karten“ |
| Später | Skizze | „noch 29 Karten“ |
| Gesperrt | Skizze, Schloss | „noch gesperrt“, darunter der Grund: Karten der Stufe davor |

- „Sitzt“ und „Gemeistert“ gelten für die Karten der Etappe, mit den heutigen Regeln.
- **Gesperrt** ist ein Ort, wenn seine Stufe noch zu ist. Sie öffnet nur durch die Karten der Stufe davor, nicht von selbst.
- **Erreicht bleibt erreicht.** Auch wenn neue Karten dazukommen, du Varianten änderst oder etwas vergisst. Es gibt keine Frist und keinen Verlust.
- Bronze, Silber und Gold für die ganze Eröffnung bleiben. Bronze braucht weiter alle Karten, Rom nur 95 %.

## Ankommen
1. Das Boot fährt ein (0,6 s), dann läuft die Farbe über den Ort (0,65 s).
2. Gleichzeitig steht unten „Willkommen in Pisa!“ und das nächste Ziel. Der Knopf „Weiterreisen“ geht sofort, niemand muss warten.
3. Die Feier kommt nach der Sitzung, nie mitten in einer Aufgabe, und je Ort nur einmal. Bei zwei Orten in einer Sitzung wird nur der letzte gefeiert.
4. Bei „Bewegung reduzieren“ ist der Ort sofort farbig, ohne Fahrt.

Blitze als Belohnung beim Ankommen sind möglich. Das entscheidet der Shop-Chat, hier ist nichts eingeplant.

## Für das spätere Einbauen
- Neu zu speichern: erreichte Orte je Eröffnung, auch in der Sicherung. Wer schon gelernt hat, bekommt seine Orte beim ersten Öffnen ohne Feier-Reihe.
- `core/path.ts` bleibt, dazu kommt eine kleine Rechnung „Karten zu Orten“.
- Die Farben der Zeichnungen kommen nach `theme/tokens.css`.
- Dateien im Entwurf: `reise.js` (Ablauf, für alle gleich), `zeichnungen.js` (Bauteile), je Reise eine Datendatei wie `italienisch-schwarz.js` und eine mit den Orten.
- Die Zeichnungen sind reiner Code, ohne Bilddateien und ohne fremde Rechte.

## Die zwölf neuen Reisen (Stand 2026-12-15)
Alle Orte sind gezeichnet, Tag und Nacht. Daten: `reisen-katalog.js`, Zeichnungen: `orte-*.js`. „Sperre“ ist die Spielstärke, ab der der Ort frei ist (sonst sofort).

### Sizilianisch: Alapin (mit Weiß, 84 Grundkarten)
Rund um Sizilien. Welt: Grundfarben, Landschaft: Strand, Reisender: `bauerDreirad`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Trapani | 7 Karten | sofort |
| Agrigent | 17 Karten | sofort |
| Ragusa | 31 Karten | sofort |
| Noto | 46 Karten | sofort |
| Syrakus | 63 Karten | sofort |
| Catania | 80 Karten | sofort |

### Sizilianische Verteidigung (mit Schwarz, 36 Grundkarten)
Von Palermo zum Ätna. Welt: Grundfarben, Landschaft: Küste, Reisender: `springerBoot`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Palermo | 5 Karten | sofort |
| Cefalù | 13 Karten | sofort |
| Taormina | 23 Karten | sofort |
| Ätna | 35 Karten | 1200 |

### Französisch: Vorstoß (mit Weiß, 66 Grundkarten)
Die Rhône hinunter ans Meer. Welt: Grundfarben, Landschaft: Fluss, Reisender: `bauerHausboot`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Lyon | 7 Karten | sofort |
| Avignon | 19 Karten | sofort |
| Arles | 32 Karten | sofort |
| Marseille | 47 Karten | sofort |
| Nizza | 63 Karten | 1000 |

### Französische Verteidigung (mit Schwarz, 60 Grundkarten)
Von Paris zum Atlantik. Welt: Grundfarben, Landschaft: Strand, Reisender: `bauerRad`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Paris | 6 Karten | sofort |
| Rouen | 17 Karten | sofort |
| Étretat | 29 Karten | 1000 |
| Mont-Saint-Michel | 42 Karten | 1000 |
| Saint-Malo | 57 Karten | 1200 |

### Caro-Kann: Vorstoß (mit Weiß, 106 Grundkarten)
Vom Dorf zur Königsburg. Welt: Mittelalter (Oliv und Gold), Landschaft: Land, Reisender: `bauerPferd`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Bauerndorf | 9 Karten | sofort |
| Alte Mühle | 22 Karten | sofort |
| Marktstadt | 39 Karten | sofort |
| Turnierplatz | 58 Karten | sofort |
| Klosterbibliothek | 79 Karten | sofort |
| Königsburg | 101 Karten | 1000 |

### Caro-Kann-Verteidigung (mit Schwarz, 53 Grundkarten)
Durch das Drachenland. Welt: Märchen (Lila), Landschaft: Land, Reisender: `laeuferDrache`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Pilzdorf | 7 Karten | sofort |
| Zauberwald | 19 Karten | sofort |
| Drachenberg | 34 Karten | 1000 |
| Wolkenschloss | 51 Karten | 1400 |

### Damengambit (mit Weiß, 66 Grundkarten)
Durch das Reich der Königin. Welt: Rosen (Rosa), Landschaft: Land, Reisender: `dameKutsche`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Rosentor | 7 Karten | sofort |
| Seerosensee | 19 Karten | sofort |
| Heckenlabyrinth | 32 Karten | sofort |
| Kristallgrotte | 47 Karten | 1000 |
| Damenschloss | 63 Karten | 1200 |

### Abgelehntes Damengambit (mit Schwarz, 40 Grundkarten)
Durch das Winterreich. Welt: Eis (Eisblau), Landschaft: Land, Reisender: `dameSchlitten`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Eiswald | 8 Karten | sofort |
| Frostdorf | 22 Karten | sofort |
| Eispalast | 38 Karten | 1000 |

### Schottische Partie (mit Weiß, 106 Grundkarten)
Durch die Highlands. Welt: Highlands (Grün und Heide), Landschaft: Land, Reisender: `springerLok`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Edinburgh | 9 Karten | sofort |
| Stirling | 22 Karten | sofort |
| Glencoe | 39 Karten | sofort |
| Glenfinnan | 58 Karten | sofort |
| Eilean Donan | 79 Karten | 1000 |
| Isle of Skye | 101 Karten | 1000 |

### Wiener Partie (mit Weiß, 69 Grundkarten)
Von Wien nach Salzburg. Welt: Grundfarben, Landschaft: Fluss, Reisender: `springerDampfer`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Wiener Riesenrad | 7 Karten | sofort |
| Schönbrunn | 20 Karten | sofort |
| Dürnstein | 34 Karten | sofort |
| Hallstatt | 49 Karten | 1000 |
| Salzburg | 66 Karten | 1400 |

### Slawische Verteidigung (mit Schwarz, 74 Grundkarten)
Von Prag nach Bled. Welt: Grundfarben, Landschaft: Land, Reisender: `bauerBus`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Prag | 8 Karten | sofort |
| Krakau | 21 Karten | sofort |
| Hohe Tatra | 36 Karten | sofort |
| Ljubljana | 52 Karten | 1000 |
| Bled | 71 Karten | 1200 |

### Königsindische Verteidigung (mit Schwarz, 55 Grundkarten)
Durch das Land der Könige. Welt: Wüste (warme Sandtöne), Landschaft: Land, Reisender: `koenigZug`.

| Ort | erreicht nach | Sperre |
|---|---:|---:|
| Udaipur | 7 Karten | sofort |
| Jodhpur | 20 Karten | sofort |
| Jaipur | 35 Karten | 1000 |
| Agra | 53 Karten | 1200 |

## Die 14 Reisen vom 2027-01-02
Je drei Orte, einer je Stufe. Daten: `reisen-neu.js`, Bauteile: `orte-neu-bauteile.js`, Bilder: `vorschau/karten-3-*.png` und `karten-4-hell.png`. Zahlen stehen oben in der Tabelle. Freigabe durch Tobias steht aus.

- Reisen mit Namensgeber folgen seinem Leben: Philidor, Aljechin, Nimzowitsch. Bei Pirc beginnt sie in seinem Geburtsort Idrija, Petrow lebte in Sankt Petersburg.
- Grünfeld spielt mit dem Namen: vom grünen Feld zum Gipfel, der Springer fährt Traktor.
- Stufe 1 hat höchstens 25 Karten (`FIRST_LEVEL_MAX` in `generator/config.py`): Überzählige späte Fallen und Kombinationen rücken in Stufe 2.
