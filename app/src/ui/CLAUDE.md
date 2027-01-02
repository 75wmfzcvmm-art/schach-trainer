# Bereich: Oberfläche
Stand: 2026-12-28. Preact. Einstieg `App.tsx`, Ansichten per Hash in `router.ts`.
Einzelheiten und Gründe je Funktion: `docs/oberflaeche-verlauf.md` – **vor dem Ändern einer Funktion dort per `grep` nach ihrem Namen suchen**. Hier nur Regeln, höchstens etwa 8.000 Zeichen.

## Wo was liegt
- `screens/` Seiten, `screens/train/` Teile des Trainings, `components/` Bauteile, `skins/` Skins, `#/kit` zeigt alle Bauteile
- `theme/tokens.css`: **Farben nur hier**
- `features.ts`: `extras.on = false` blendet Geschenk, Tagesaufgaben, Truhe, Wochenrückblick, Herausforderung aus; `sammlung.on` Shop, Skins, Album. Tests laufen mit `extras.on = true` (`test/setup.ts`), `test/reduziert.test.tsx` mit `false`.
- `src/journeys/*.json` nie von Hand ändern: in `app/` `node scripts/reisen-export.mjs` (`--check` prüft)

## Texte und Aussehen
- Deutsch, „du“, so kurz wie möglich. Kurze Sätze statt Gedankenstrich, Komma oder „und“ statt „·“. Lob nur von Gambi.
- iPhone-Texte über `native()` unterscheiden (Sicherung teilen statt herunterladen, Mitteilung statt Kalendertermin).
- Knöpfe und antippbare Karten haben unten eine Kante (`--edge`). Alles andere flach mit dünnem Rand: kein Schatten, kein Verlauf, kein Schein.
- Keine gesperrten Großbuchstaben, keine kleine Zeile über der Überschrift, kein farbiger Streifen links, keine Emoji als Symbole (`test/layout-css.test.ts`).
- Schriftstärke 700/800/900; Größen 10, 12, 13, 14, 15, 17, 20, 24, 30, 44; Ecken nur `--r-*`. Mehrere Zahlen: `.werte`. Abschnitte: `.section-title`.
- Nullen zeigen wir nicht. Kartennamen immer durch `germanName`. Skins immer über `SkinArt`, nie `skinSvg`.
- Gambi: Stimmung nur über Kopfhaltung, Ohr, Auge, Maul. Kein Zubehör, ein kleines Ohr hinten am Kopf.
- `theme-color` in `index.html` muss zu `--bg` passen.

## Bedienung
- Hell und dunkel prüfen, Zielbreite 390 px, auch 320 px. Tippflächen mindestens 44 px.
- Kontrast 4,5:1; `aria-label` auf `span`/`div` braucht `role="img"`; der zugängliche Name eines Knopfs enthält den sichtbaren Text.
- „Weniger Bewegung“ beachten: dann nur Aufleuchten. Effekte sperren nie Klicks und bewegen nur `transform` und `opacity`.
- Raster mit Text: `minmax(0, 1fr)` und `min-width: 0`, sonst drückt ein langes Wort die Spalten aus dem Bild.
- Kopf auf Heute: eine Zeile, mindestens 12 px Abstand (`e2e/home-kopf.spec.ts`).

## Entscheidungen von Tobias (nicht zurückdrehen)
- Kein Spielerrang. Spielstärke ist nicht einstellbar, sie passt sich an.
- Blitze und Rangliste (Blitze, In Folge, Liga) sind immer an. Menü: Heute, Eröffnungen, Meine Partien, Rangliste.
- Serienschutz der **Tage** ist mit `extras.on = false` aus, der Serienschutz der **Karten** (×N, Schild, Video) bleibt, aber nur im Training.
- Reise: Varianten an den Orten, immer mit Brett, wenig Text. Stufen als Schild auf der Karte und eine Zeile unten, nie extra Bildschirme.
- Trainingskopf: nur Titel und Aufgabe, kein Balken. Trainingskarte auf Heute mittig.
- Feld-Hilfe: kaum sichtbar und selten, erst nach Fehlern oder wenn es schwerfällt, nie beim ersten Nachspielen.
- Erklärung in kurzen Schritten: ein Gedanke je Klick (Warum, „Und sonst?“, Was droht, Was du davon hast), das Brett spielt mit, danach höchstens zwei ähnlich gute Züge. Gambis Text muss dabei ganz zu sehen sein.
- Warum-Blatt: oben Warum und Merksatz, darunter höchstens zwei Gruppen zum Aufklappen („Andere Züge“, „So geht’s weiter“), nie leere Abschnitte.
- Zum Mittelspiel-Plan zieht das Brett hin, es springt nicht.
- Einstieg: erst eine Aufgabe, dann Fragen, kein Video. Neue Linien zeigt Gambi erst, dann ohne Bewertung nachspielen, später abfragen.
- Einstellungen: oben das Wichtige, der Rest unter „Mehr Einstellungen“.

## Stolperfallen
- Training: „Weiter“ läuft genau einmal über `next()`; aus `shown` zählt die Karte als falsch. Bei `works: false` nie die Lösung verraten.
- Nichts darf „Weiter“ auf dem iPhone unter den Rand schieben: neue Hinweise ohne eigene Höhe einbauen.
- Beste Linien (`EngineLines.tsx`, `useTopLines.ts`): genau so hoch wie Zugliste und Gambis Text zusammen, beim freien Ziehen von selbst, sonst über den Knopf in der Zugleiste. Nie vor dem Lösen und nie bei „Nochmal versuchen“.
- „Letzte Karte“ (`LastCard.tsx`) ist nur Ansicht: Wertung und Zeit stehen, `Train` bleibt eingehängt. Der Knopf fehlt, wenn dieselbe Karte wiederkommt.
- Karte gelernt, sitzt, gemeistert (`StufenStempel.tsx`): Auslöser nur `milestone()` in `core/stage.ts` und die zweite richtige Lösung nach einem Fehler. Wartet auf die Falle, sperrt keine Klicks.
- Reisefilm (`ReiseFilm.tsx`, Ablauf in `Rundenende.tsx`): Vollbild vor dem Endbildschirm, 3 bis gut 4 Sekunden, einmal je Runde und nur bei Fortschritt. Antippen überspringt, bei „weniger Bewegung“ entfällt er. Andere Feiern warten (`filmLaeuft`). Ausprobieren: `#/kit`.
- Feiern auf dem Brett (`SerieFeier.tsx`, `StufenStempel.tsx`, Zeichnungen in `FeierBild.tsx`): eine Feier je Anlass, Ton und Vibration genau beim Aufschlag, nach einer Falle erst `FALLE_MS` später. Laufen beide, steht die Serie oben und die Sterne unten. Kein Windrad, kein buntes Konfetti (Tobias: „billig“).
- Brett: `will-change` auf den Figuren bleibt an, Brettbreite ist ein Vielfaches von `--board-step`, Figuren gleiten mit `--ease-piece`. Sonst ruckt es am Zugende.
- Skin bleibt bei seiner Figur; geschlagen heißt weg (`assignSkins`).
- Gambis feste Sätze stehen in `src/data/spoken-lines.json` und im Code: gleich halten.
- Neue Funktion oder Seite: Schritt in `ui/guide.ts` ergänzen (`test/guide.test.tsx`). Klassen `.anleitung…`; `.guide` gehört dem Steckbrief.
- Konto-Anmeldung erst nach dem Häkchen „mindestens 16“. `DeleteAllData.tsx` löscht das Konto mit. Login-Knöpfe nach den Vorgaben von Apple und Google.
- Rangliste: Melden und Blockieren müssen im Profilblatt erreichbar bleiben.
- „Neue Version verfügbar“ wartet, solange ein Training läuft.
- Der cburnett-Abschnitt in `public/LICENSES.txt` bleibt, solange `public/intro/vorstellung.mp4` die alten Figuren zeigt.
