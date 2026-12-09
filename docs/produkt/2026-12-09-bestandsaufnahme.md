# Muster-Trainer – Bestandsaufnahme und Vorschläge (9. Dezember 2026)

Ziel: Aus dem Eröffnungs-Trainer wird eine richtige Trainings-App. Man soll merken, dass man vorankommt, und jeden Tag wiederkommen wollen.
Dieses Dokument ist Schritt 1: Was gibt es schon, was bleibt, was fliegt raus, was fehlt.
Danach folgen: Methode und Umsetzung (Schritt 2), dann Design (Schritt 3).

Legende: ✅ behalten · 🔧 behalten, aber reparieren oder umbauen · ➕ ausbauen · ✂️ streichen oder verstecken

## 1. Was die App heute kann

### Training
| Funktion | Heute | Vorschlag |
|---|---|---|
| Sitzung „wie Karteikarten“ | Jede Karte muss **3× hintereinander fehlerfrei** gelöst werden. Bei einer Linie mit 8 eigenen Zügen sind das 24 Züge für „1 Karte“. | 🔧 **Das war die Beschwerde deines Kollegen.** Vorschlag: Beim ersten Mal fehlerfrei gelöst, ist die Karte erledigt. Nach einem Fehler muss sie 2× in Folge sitzen. Startseite zeigt Minuten statt Kartenzahl. |
| Zeitabstände (FSRS) | Karten kommen in **wachsenden Abständen** wieder (1 Tag, 3 Tage, 1 Woche …). Nur der erste Versuch am Tag zählt. | ✅ Gibt es schon. Fehlt nur die Erklärung in der App. |
| „Gemeistert“ | Karte gilt als gemeistert, wenn der Lernplan sie sich mindestens **21 Tage** merkt. Das sieht man nirgends. | 🔧 Erklären („Sitzt sicher – kommt erst in 3 Wochen wieder“), Stufen sichtbar machen: Neu → Lernen → Sitzt → Gemeistert. |
| Kartentypen | Linie, Bester Zug, Falle bestrafen; „Vorsicht, Falle“ ist **standardmäßig aus** (152 Karten liegen brach); Motive: 0 Karten; Fehler aus eigenen Partien. | ➕ Fallen-vermeiden einschalten; Motive (Puzzles) ausliefern = der Schritt zu „tieferen Stellungen“. |
| Hilfen | 3 Versuche, Drohungspfeil von Stockfish, unmerkliche Hilfsfelder, Lösung zeigen, Selbst nachspielen | ✅ |
| Bewertungsbalken | erst nach dem Lösen, unter dem Brett | ✅ |
| Gambi (Maskottchen, Stimme) | kündigt an, erklärt, 138 Sprachaufnahmen | ✅ Design kommt in Schritt 3 |
| Zeitmodus | Zeitbalken pro Karte | ✂️ in Einstellungen verstecken, kaum genutzt |

### Brett und Gefühl
| Funktion | Heute | Vorschlag |
|---|---|---|
| Ziehen und Tippen | beides | 🔧 **Erledigt (dieser Stand):** beim Halten große Figur über dem Finger und großer Zielkreis wie chess.com |
| Klang | selbst erzeugtes „Klopfen“ | 🔧 Holzklang wird gerade neu gebaut |
| Vibration | gibt es nicht | ➕ kurzes Vibrieren bei Zug, Fehler, Erfolg (Android; iPhone erst in der App-Store-Version) |
| Brett und Figuren | ein Stil | ➕ Skins (Holz, Marmor, Turnier …) als Belohnung freischalten – Schritt 3 |

### Motivation
| Funktion | Heute | Vorschlag |
|---|---|---|
| Serie (Flamme) | ✅ | ✅ |
| Serienschutz | 1 je 7 Tage, max. 2 | ✅ |
| Tagesziel | fest 10 Karten, keine Feier | 🔧 einstellbar beim Einstieg, Feier beim Erreichen |
| Kombo ×n | zählt auch Wiederholungen derselben Karte | 🔧 nur neue Lösungen zählen |
| Rangliste | Rekord „Karten in Folge“ | 🔧 zu Wochen-Ligen umbauen, sobald es genug Spieler gibt |
| XP, Level, Abzeichen | gibt es nicht | ➕ Kern von „ich komme voran“ |
| Statistik | gibt es nicht | ➕ Fortschrittsseite: gemeistert je Eröffnung, Verlauf, Prognose |

### Startseite – zu viel auf einmal
Heute: Begrüßung, Serie, Schutz, große Startkarte, Tagesziel, Sicherungs-Erinnerung, Rangliste (Top 5), Liste „Aktiv trainiert“ (alle Zeilen führen zum selben Ort).
Vorschlag „ausmisten“:
- **Oben:** Serie + Tagesziel in einer Zeile.
- **Mitte:** ein einziger großer Knopf „Weiter lernen · ca. 6 Min.“.
- **Darunter:** „Dein Weg“ – Fortschritt je Eröffnung als Pfad mit Stufen (ersetzt die Liste).
- **Rangliste** wandert auf einen eigenen Reiter. **Sicherungs-Erinnerung** nur noch als kleiner Hinweis, wenn nötig.

### Eröffnungen, Analyse, Daten
| Funktion | Heute | Vorschlag |
|---|---|---|
| Eröffnungs-Katalog | 16 Einträge, davon 8 erst in Arbeit (laufen gerade durch den Generator) | ➕ |
| Varianten ansehen, Erklärungen | ✅ | ✅ |
| chess.com-Analyse, Fehler aus eigenen Partien | ✅ stark | 🔧 Es gibt keine Seite „Meine Fehler“, obwohl die App darauf verweist |
| Sicherung per Datei | Wiederherstellen verliert Serienschutz und Tagesstand | 🔧 Fehler beheben |
| Konto und Cloud-Sync | gibt es nicht | ➕ für den App Store nötig (Gerätewechsel, Kauf) |

## 2. Was neu dazukommt (Vorschlag)

1. **Lernplan mit Fragebogen** beim Einstieg: Spielstärke (oder chess.com-Name), Farbe, Ziel (Eröffnungen sicher / Fallen / Mittelspiel-Muster), Zeit pro Tag, Trainingstage. Ergebnis: ein Wochenplan mit Aufgaben an festen Tagen.
2. **Pfad statt Liste:** Lektionen als Stationen auf einem Weg (wie Duolingo), Stufen je Eröffnung, Abzeichen am Ende.
3. **Tiefere Muster:** Motive aus Lichess-Puzzles (Generator kann es schon), später Mittelspiel-Pläne je Eröffnung.
4. **XP und Level**, Wochen-Ligen, Belohnungen (Skins, Figurensätze).
5. **Erinnerungen** (Push) zur gewählten Trainingszeit.
6. **Fortschrittsseite.**

## 3. Offene Entscheidungen (für Tobias)
- Sitzungsregel: siehe Tabelle Training, erste Zeile.
- Reihenfolge: zuerst Lernplan + Pfad oder zuerst XP/Level + Fortschrittsseite?
- App Store: ab wann native App (Capacitor) – nötig für iPhone-Vibration und zuverlässige Erinnerungen.
