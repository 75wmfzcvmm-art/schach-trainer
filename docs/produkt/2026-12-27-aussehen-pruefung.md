# Prüfung: Was wirkt gevibecoded, was schreckt ab?

Stand 27.12.2026. Durchgespielt als neuer Nutzer (390 × 844, hell und dunkel, als Anfänger und mit Vorwissen), dazu Website und Store-Bilder. Ergänzt das Game-Design-Gutachten vom 22.12. (Spielspaß und Bindung).
Nicht gesehen: Rangliste mit echten Daten, Rundenende, echtes iPhone.

## 1. Was die Recherche sagt

| Schreckt ab | Zieht an |
|---|---|
| App wird nicht mehr gebraucht (39 %), Speicherplatz (20 %) [1] | Gute Bewertungen, gute Bilder im Store [3] |
| Zu viel Werbung und zu viele Mitteilungen [1] | Schneller erster Erfolg, klare Einführung [4] |
| Technische Fehler, verwirrende Bedienung [1] | Erkennbarer Anbieter, echter Kontakt, klarer Datenschutz [5] |
| Viele gehen in den ersten Tagen: nach Tag 1 bleiben im Mittel 25 %, nach Tag 30 nur 4 % [4] | Eigener Stil statt Baukasten [2] |

**Typisch gevibecoded** [2]: drei gleiche Kästen auf der Startseite, Standardschrift, lila Verläufe, Emoji als Symbole, Karten in Karten, leere Seiten ohne Hinweis, austauschbare Sätze, uneinheitliche Knöpfe.

Die Zahlen stammen von Firmen, die selbst etwas verkaufen. Als Richtung brauchbar, nicht als Beweis.

## 2. Was schon gut ist

- Keine Werbung, kein Kontozwang, läuft offline.
- Kein Lila, keine Emoji-Symbole, einheitliche Knöpfe mit Kante.
- Eigene Figuren, Skins und Reisekarten geben der App ein eigenes Gesicht.
- Erklärungen am Brett („Der Gegner droht dxc6“) sind konkret.

## 3. Was auffällt

🔴 zuerst · 🟡 danach · 🟢 Feinschliff

### Wirkt gevibecoded

| | Wo | Problem | Besser |
|---|---|---|---|
| 🔴 | Website | Drei gleiche Kästen, weiche Schatten, Gedankenstriche, Beige. Kein einziges Bild der App | Echte Aufgabe zum Ausprobieren oder echter Screenshot, Farben der App |
| 🔴 | Überall | Vier verschiedene Pferde: graues 3D-Pferd (Website), blauer Gambi (Video), gelbes Fohlen (App), flacher Springer (Symbol) | Fohlen als Figur, Springer als Logo. Die anderen weg |
| 🟡 | Vorstellungsvideo | Zeigt alte Figuren und alten Gambi, 81 Sekunden | Neu, höchstens 20 Sekunden, oder weglassen |
| 🟡 | Store-Bilder | Nackte Screenshots mit „×0“ und „0/20“ | Ein kurzer Satz je Bild, Stand mit Fortschritt |
| 🟢 | GitHub | 304 von 308 Commits stehen öffentlich unter dem Namen „Claude“ | Sehen nur Neugierige, kann so bleiben |

### Einstieg: zu lang bis zum ersten Zug

| | Problem | Besser |
|---|---|---|
| 🔴 | Vor dem ersten Training: Video, 5 Schritte, bei Anfängern eine Lektion, dann eine Anleitung mit 33 Schritten | Eine Aufgabe zuerst, Fragen danach. Anleitung nur 3 Schritte, der Rest erst beim Öffnen der jeweiligen Seite |
| 🔴 | Die erste Karte fragt Züge ab, die noch nie gezeigt wurden. „Lösung“ erscheint erst nach einem falschen Zug | Neue Eröffnung einmal vorspielen, dann nachspielen lassen |
| 🟡 | „Ich kenne schon ein paar“ ist golden hervorgehoben, „Ich fange gerade an“ nicht | Beide gleich |

### Proportionen und Ordnung

| | Wo | Problem | Besser |
|---|---|---|---|
| 🔴 | Training | Vier Textzeilen drängen sich über dem Brett, darunter bleiben rund 150 px leer | Oben nur Titel und Aufgabe, Brett tiefer, Gambi direkt darunter |
| 🔴 | Heute | „×0“ ist so hoch wie „Training starten“ und sagt Neuen nichts. „0 Tage“ ebenso | Beides erst zeigen, wenn es größer als 0 ist |
| 🟡 | Eröffnungen | Kopf und Haken verdecken Figuren auf dem Minibrett | Kopf neben den Namen, Haken an den Kartenrand |
| 🟡 | Brett | Im Training randlos, in den Grundlagen kleiner mit braunem Rahmen | Ein Brett, eine Größe, ein Rahmen |
| 🟡 | Einstellungen | Kein Zurück-Pfeil, anders als bei den übrigen Unterseiten | Pfeil und gleiche Titelgröße |
| 🟡 | Einstellungen | Fast vier Bildschirme lang, sechs Schalter nur für Kartentypen, fünf gleich große Hilfe-Knöpfe | Oben die fünf wichtigsten, Rest unter „Mehr“. Hilfe als schlichte Liste |
| 🟢 | Schrift | Viel Text in 12 bis 14 px | Weniger Größen, Erklärtexte ab 14 px |
| 🟢 | Einstieg | Untere Hälfte leer, Knöpfe hängen oben | Knöpfe nach unten in Daumennähe |

### Leere Seiten

| | Wo | Problem | Besser |
|---|---|---|---|
| 🔴 | Fortschritt | Nur Nullen, 28 graue Felder als „ausgelassen“, dazu „377 neu“ | Vor der ersten Runde ein Satz und „Training starten“. Tage vor dem Start nicht als ausgelassen zählen |
| 🟡 | Sammelalbum | Lange Wand aus Kästen mit „?“, viereinhalb Bildschirme | Je Seite nur die nächsten vier, Rest als Zahl |
| 🟡 | Sammelalbum | Oben „0 von 97“, darunter „1 / 22“ | Gleich zählen |

### Vertrauen und Technik

| | Problem | Besser |
|---|---|---|
| 🔴 | Nutzungsbedingungen zeigen öffentlich „Entwurf“, das Impressum fehlt | Vor dem Start klären (steht in `rechtliches-todo.md`) |
| 🔴 | Store-Text wirbt mit „Tagesaufgaben“, die sind in der App ausgeblendet | Aus dem Text streichen |
| 🟡 | iPhone-App rund 180 MB (Test-Build), davon 164 MB Gambis Stimme. Speicherplatz ist ein häufiger Grund fürs Löschen | Stimme je Eröffnung erst bei Bedarf laden |
| 🟡 | Die Web-Adresse `75wmfzcvmm-art.github.io` wirkt fremd | Adresse bleibt (Lernstand). Nach außen immer zugzy.app nennen |

## Stand der Umsetzung (27.12.)

**Erledigt:** Einstieg, Anleitung, neue Züge zuerst zeigen, Rundenende, Nullen, leere Seiten, Trainingskopf, Einstellungen, Sammelalbum, Kacheln, ein Brett überall, Website, Store-Text, Store-Bilder.

**Offen:**
- App-Größe: Gambis Stimme ist 195 MB. Kleiner rechnen bringt nur rund 38 % (gemessen an 5 Dateien) und kostet Klang. Besser wäre Laden bei Bedarf, dann sprechen neue Eröffnungen aber nicht sofort offline. Entscheidet Tobias.
- Vorstellungsvideo: erscheint nicht mehr. Ein neues entsteht in einem eigenen Chat.
- Impressum und „Entwurf“ bei den Nutzungsbedingungen: Tobias.

## 4. Reihenfolge

1. **Die ersten 15 bis 20 Minuten** (Tobias, 27.12.):

| Minute | Was passiert |
|---|---|
| 0–1 | Eine Aufgabe lösen: Matt in einem Zug |
| 1–3 | Drei Fragen: Vorwissen, Eröffnungen, Zeit |
| 3–8 | Erste Runde startet von selbst. Neue Züge erst sehen, dann spielen |
| 8–9 | Rundenende ohne Nullen, „Noch eine Runde“ |
| 9–18 | Zweite und dritte Runde: Bekanntes kommt wieder, Neues dazu |
| danach | „Heute“ mit 3 Hinweisen. Jede andere Seite erklärt sich beim ersten Öffnen |

2. **Ein Gesicht:** Website neu, altes Pferd und altes Video weg.
3. **Training aufräumen:** Kopf kürzen, Platz unter dem Brett nutzen.
4. **Ordnung:** Einstellungen, Sammelalbum, Kacheln, Brettrahmen.
5. **Store:** Bilder mit Sätzen, falschen Text streichen, App kleiner machen.

## Quellen

1. CleverTap, über 2.000 Befragte: <https://clevertap.com/blog/uninstall-apps/>
2. The Fountain Institute: <https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui> · DEV: <https://dev.to/alichherawalla/what-makes-an-app-look-vibe-coded-5142> · AxonBuild: <https://axonbuild.com/blog/how-to-tell-if-an-app-was-vibe-coded/>
3. AppTweak: <https://www.apptweak.com/en/aso-blog/app-store-conversion-rate>
4. UXCam (Einführung als Ursache: Einschätzung, nicht gemessen): <https://uxcam.com/blog/mobile-app-retention-benchmarks>
5. ESET: <https://www.eset.com/blog/en/home-topics/device-protection/is-new-vibe-coded-app-safe-5-questions-ask-first/>
