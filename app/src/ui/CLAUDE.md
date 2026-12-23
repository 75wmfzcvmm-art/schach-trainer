# Bereich: Oberfläche
Stand: 2026-12-12. Preact. Einstieg `App.tsx`, Ansichten per Hash in `router.ts`.

- `screens/`: Shop (Skins), Home, Openings, Train, SessionDone, Basics, Analyse, MyMistakes, RepeatedMistakes, Progress, Ranking, Settings, Onboarding, Intro, Kit (Bauteil-Schau)
- `components/`: Brett `Board.tsx` + `boardModel.ts`; Maskottchen `Gambi.tsx` (Fohlen als Springerfigur, vier flache Farben; Stimmung nur über Kopfhaltung, Ohr, Auge, Maul, kein Zubehör; ein kleines Ohr hinten am Kopf, nie auf der Stirn; Vorlagen in `docs/brand/zugzy-logo/`), `Coach.tsx`; `Leaderboard.tsx`, `AccountPanel.tsx`; Blätter `StationSheet.tsx`, `sheetGesture.ts`
- Reisen (ersetzen auf „Heute“ den Stationsstreifen, wenn es zur Eröffnung eine Reise gibt): `components/JourneyCard.tsx`, `components/JourneyMap.tsx`, `screens/Journey.tsx` (`#/journey/<slug>`), `journeyMap.ts` (SVG), `journeys.ts` (lädt `src/journeys/*.json` erst bei Bedarf). Die JSON-Dateien erzeugt `node scripts/reisen-export.mjs` aus `docs/produkt/reisen/` (nie von Hand ändern; `--check` prüft). Farben unter `.jmap` in `tokens.css`, Aufbau in `theme/journey.css`.
- Blitze und Skins: `components/Blitz.tsx` (Symbol, Serien-Rahmen, „+N“), `components/Geschenk.tsx` (Startgeschenk), `skins/art.ts` (Set 2: 47 Skins in Teams, Zeichnungen in `skins/set2/`, Entwurf `docs/produkt/figuren/set2*.js`), `skins/SkinArt.tsx` (immer dieses Bauteil statt `skinSvg` benutzen, sonst wird bei jeder Fingerbewegung neu gezeichnet), `skins/wear.ts` (welche Figur welchen Skin trägt)
- `theme/`: `tokens.css` (**Farben nur hier**), `base.css`, `board.css`, `screens.css`
- Sonstiges: `training.ts` (Training ↔ Speicher/Engine), `useCatalog.ts`, `notices.ts` (URLs zu Hilfe, Datenschutz, Nutzungsbedingungen), `backupActions.ts`, `startup.ts`, `update.ts`, `ErrorBoundary.tsx`

## Regeln
- Barrierefreiheit: Kontrast 4,5:1; `aria-label` auf `span`/`div` braucht `role="img"`; der zugängliche Name eines Knopfs muss den sichtbaren Text enthalten. Stand: `docs/barrierefreiheit.md`.
- Hell und dunkel prüfen, Zielbreite 390 px.
- Texte sind Deutsch, Anrede „du“.
- Design-Vorgaben: `docs/superpowers/specs/2026-12-09-design-politur-design.md`, Marke in `docs/brand/`.

- Training: Unter der Überschrift sagt ein Satz vor dem Zug, was gefragt ist (`taskSentence` in `core/labels.ts`, je Kartentyp; bei `works: false` ohne Lösung zu verraten).
- Reise: Varianten stehen an den Orten, nicht in einem eigenen Blatt (Tobias 2026-12-20: „immer mit Brett“, wenig Text). Antippen eines Orts zeigt Knöpfe je Variante (Zug wie „3…Sf6“), Brett zum Blättern/Abspielen mit markiertem letzten Zug, Name, „Dein Plan“ (`ziel`), Falle hinter „Achtung, Falle“ (`components/PlaceVariants.tsx`). Zuordnung Ort → Variante über die Karten der Etappe (`placeVariants` in `ui/variants.ts`, neue zuerst). Mit Varianten ist das Ortsbild ein flaches Band (`jsheet--compact`). `worum`, `gegner`, `verwechslung` und `landkarte` der Datei werden derzeit nicht gezeigt. Daten: `public/notes/<slug>.variants.json` vom Karten-Chat.
- Training: „Weiter“ läuft über `next()` (genau einmal, auch bei Doppeltipp; aus `shown` zählt die Karte als falsch). Beim Vorspielen der Lösung gibt es „Überspringen“. Kein Erfolgston nach gezeigter Lösung.
- Training: Vorspielen mit `replaySteps` (Anfangszüge zügiger, letzte zwei in Ruhe). Gambi sagt am Anfang die Aufgabe, die Variantenidee beim ersten Mal unter „Warum?“ (goldener Punkt am Knopf, nicht in der Blase – sonst rutscht „Weiter“ unter den Rand); kurzes Lob nach richtigem Zwischenzug. Zugliste zeigt auch die schon gespielten Aufgabenzüge (`CardSession.played()`).
- Heute: fälliges Geschenk oben, Ankündigung unter dem Training (`GeschenkKarte nur=…`). Shop hat Zurück-Knopf. Einstellungen: „Trickaufgaben“ statt „Anteil geht nicht“, Grundlagen als eigene Zeile.
- Warum?-Blatt: Erklärteile mit Überschriften (Warum, Was droht, Vorsicht, Was du davon hast), „Nicht verwechseln“ hinter Knopf (`ExplainParts` in Train.tsx).
- Merksatz und Mittelspiel (2026-12-22): Gambi sagt nach dem Lösen `card.tip` (sonst `why`), Pfeile weiter aus `why`. „Warum?“ startet gleich die Erklärung am Brett (Blatt nur ohne Pfeile oder bei neuer Variantenidee); am letzten Schritt „Fertig“, „Mittelspiel“, darunter „Alles lesen“ (Blatt). Das Blatt zeigt oben den Merksatz (`.why__tip`) und den Knopf „Mittelspiel“. Mittelspiel = Pläne der Variante als Schritte am großen Brett (`planWalk` in explainWalk.ts, `plansFor` in variants.ts, geladen in `screens/train/useMittelspiel.ts`), Knopf „Nächster Plan“. Linien-Karten: Zugnummer im Text wählt die Stellung.
- Erklärung am Brett: „Am Brett zeigen“ im Warum?-Blatt führt Teil für Teil durch die Erklärung (`explainWalk.ts`, Züge aus dem Text über `core/explainMoves.ts`); Pfeile kommen nacheinander (rot Gefahr, grün gut, blau Folgezug), Zielfeld mit Ring.
- Heute rechnet neu, wenn die App aus dem Hintergrund zurückkommt (`refreshOnReturn.ts`); die Minutenzahl enthält erwartete Wiederholungen nach Fehlern und die Zugabe (`estimateMinutes` in core/config.ts).
- Gambis kurze Erklärung nach dem Lösen und bei „Jetzt du“ markiert genannte Züge (Pfeile) und Felder (Ring) auf dem Brett (`explainMarks` in Train.tsx); beim Durchblättern weg.
- Spieleffekte: Blitzflug vom Zielfeld zum Zähler mit Hochzählen und Funken (`BlitzFlug.tsx`), Serien-Feier ab ×5 mit Konfetti, Brett wackelt bei Fehlern, goldener Ring beim richtigen Zug, Konfetti-Regen am Trainingsende (`Effekte.tsx`, `SessionDone.tsx`). Alles ohne Klicksperre, bei weniger Bewegung nur Aufleuchten.
- Falle schnappt zu (Task 5): nach gelöster Falle (`trap_punish`, nicht geübt, Lösung nicht gezeigt) dunkelt das Brett 900 ms ab, Lichtkreis auf dem Fangfeld (`components/FalleMoment.tsx`, Feld aus `screens/train/falle.ts` `trapSquare`), lösender Zug 450 ms, Ton `trap`. Nur transform/opacity, pointer-events none; Zeitgeber endet mit dem Kartenwechsel; bei weniger Bewegung nur Aufleuchten.
- Welten (2026-12-21, Plan `docs/superpowers/plans/2026-12-21-welten.md`): jede Reise ist eine Welt. `ui/welten.ts` (`worldLine`, `worldsOf`, `worldProgress`, `arrival`, Signal `trainWorlds`). Training: in der Zeile über dem Kartentitel (`WeltChip` in `TrainHeader`, `.welt-zeile` in journey.css) erst 1,8 s der Weltname, dann „noch N Karten bis Ort“; dünner Balken unter dem Titel (absolut, keine eigene Höhe, sonst rutscht „Weiter“ auf dem iPhone unter den Rand). Die Aufgabenzeile ist dann `sr-only`, der Trick-Hinweis bleibt sichtbar. Rückt nach jeder neuen Karte vor; bei Weltwechsel erscheint der Name neu. Keine Feier im Training (Konzept). „Training starten“ in der Reise trainiert nur diese Welt (`startTraining(slug)`, `sessionCards(entry)`). Rundenende: je Welt der Runde (höchstens `MAX_WAYS` = 3, `lastWays`) Titel, Weg per `JourneyMap from=…` in 900 ms, „Neuer Ort: X“ oder „Noch N Karten bis X“, Knopf „Karte ansehen“. Heute: Weltname unter dem Eröffnungsnamen (`jcard__world`). Konfetti-Regen nur bei `extras.on`.
- Erinnerung und Ankunft (Gutachten `docs/produkt/2026-12-22-game-design-gutachten.md`; kein Spielerrang, Tobias 2026-12-23): `components/Erinnerung.tsx`: Kalendertermin (.ics, täglich) als Karte am Rundenende (einmal, „Nein danke“ = `{off:true}`) und in den Einstellungen unter Training. Neuer Ort am Rundenende: `JourneyMap arrivedAt` (Figur fährt hin, Ort deckt sich auf), danach `OrtAnkunft` (goldenes Banner, Funken, Ton `done` nach 1350 ms); Meta `journeys.shown` wird gesetzt, damit die Reise es nicht wiederholt. CSS: `theme/erinnerung.css`, `.ort-ankunft` in done.css.
- Welle und Flamme (Task 7): `RichtigRing` hat zusätzlich `span.richtig-welle` über das Brett; die Flamme wächst mit `flammenGroesse` (+1 % je Tag, max. +30 %, als `--wuchs`). Figuren gleiten 80 ms („Normal“, `ANIMATION_MS`) mit eigener Kurve `--ease-piece`: `--ease-out` legte 70 % im ersten Bild zurück und stand dann ein Bild lang knapp neben dem Feld. Die gezogene Figur liegt oben (`piece.moved`). `will-change` auf den Figuren bleibt an und die Brettbreite ist ein Vielfaches von `--board-step` (ganze Gerätepixel je Feld), sonst rückt die Figur am Ende um einen Pixelbruchteil. Rochade und en passant zieht `applyMove` in einem Schritt.
- Skins: Ein Skin bleibt bei seiner Figur; wird sie geschlagen, ist er weg statt auf eine Nachbarfigur zu springen. Neu verteilt wird erst, wenn Figuren dazukommen (neue Karte, Zurückblättern) – `assignSkins(men, skins, prev, prevMen)`.

- Gambi liest vor (2026-12-23): Merksatz nach dem Lösen (`sayThen`), Warum?-Blatt beim Öffnen (Merksatz, Erklärteile; „Nicht verwechseln“ beim Aufklappen), jeden Schritt von „Am Brett zeigen“ und die festen Trainingssätze (`src/data/spoken-lines.json`, Text dort und im Code gleich halten). Schließen verstummt nur den eigenen Satz (`hush(voiceTurn)`). Sprüche ruhiger, ohne „Wahnsinn“/„on fire“.

## Bindung (2026-12-19)
- Blitz-Serienschutz: `core/combo.ts` (comboShield, MAX_SHIELDS 2, MIN_RESCUE_COMBO 3), Banner `train__rescue` in Train.tsx, Video-Platzhalter `components/VideoPause.tsx` (später Belohnungswerbung); angeboten nur im Training, wenn die Serie reißt (`RescueBanner`), nicht auf Heute (Tobias 2026-12-22).
- Schilde oben auf Heute antippbar → Erklärblatt (Tage- und Blitz-Serie).
- Tagesaufgaben: `core/quests.ts`, `components/Tagesaufgaben.tsx`; Fortschritt aus training.ts.
- „Morgen wartet“: `core/tomorrow.ts`, Karte in SessionDone.
- Wochenrückblick: `core/weekReview.ts`, `components/Wochenrueckblick.tsx` oben in Progress.
- Wochen-Truhe: `core/chest.ts`, `components/Truhe.tsx` auf Heute.
- Sammelalbum: `core/album.ts`, `screens/Album.tsx` (View "album", Knopf im Shop).
- Freunde herausfordern: `core/challenge.ts` (Link `#/challenge/<id>?t=&s=`, nur Karten-ID und Zahlen), `screens/Challenge.tsx`, Knopf „Freund herausfordern“ nach gelöster Falle in Train.tsx.

## Aufgeräumt (2026-12-20, Entwurf `docs/superpowers/specs/2026-12-20-aufraeumen-design.md`)
- Heute: Kopf nur Flamme (Tage-Schutz als Abzeichen), Serie ×N (Blitz-Schutz als Abzeichen), Blitze. Tagesziel in der Trainingskarte, „Heute noch“ kompakt (Tagesaufgaben), Truhe nur bei bereit.
- Progress heißt „Fortschritt & Sammlung“: Woche, Truhe, Eingang Sammelalbum (`theme/sammlung.css`).
- Train.tsx aufgeteilt in `screens/train/` (Hooks useWalk/useRescue/useBlitzFlug/useWackeln, Unterkomponenten).

## Rangliste (2026-12-20)
- Drei Reiter „Blitze | In Folge | Liga“ (`screens/Ranking.tsx`, `LeaderboardList sort=…`); zuerst Blitze insgesamt, Karten in Folge als „×N“ wie auf Heute.
- Wochenliga: `components/League.tsx` (Stufe, „Noch N Tage“, Ergebnis der Vorwoche, eigene Gruppe; Aufstieg grün, Abstieg rot getönt mit Pfeil). Daten aus `core/league.ts` (Server-Chat, `supabase/liga.sql`).
- Spielerprofile (2026-12-21): Zeilen in Blitze, In Folge und Liga sind Knöpfe (`RowMain` in `Leaderboard.tsx`, mind. 44 px; „Melden“ daneben, nicht darin) → `components/Profil.tsx` (`ProfilBlatt` lädt, `ProfilInhalt` zeigt: Liga-Wappen, 6 Kacheln, Raster aller Errungenschaften, nicht erreichte gesperrt; Beispiel in `#/kit`). Ohne eigenen Namen zeigt die Rangliste unter der Namenswahl Blitze und In Folge (ohne Liga), Profile lassen sich öffnen. Wer schon vor den Profilen dabei war, sieht oben einmal `ProfilHinweis` („Verstanden“ meldet, oder „Aus der Rangliste löschen“; Tobias 2026-12-22).
- Gesammelte Blitze meldet `flushCheckIns` (nach jeder Runde und beim Öffnen der Rangliste). Braucht `lb_report_blitze` und `lb_top(…, p_sort)` vom Server-Chat; vorher nicht pushen.

## Bedienbarkeit (2026-12-21)
- Einstieg: In „Was spielst du?“ wählt ein Tipp aus/ab (`OpeningsGrid quickSelect`), Einzelheiten hinter dem Info-Knopf; „Weiter“ erst, wenn die Karten geladen sind. `useCatalog` lädt nacheinander (`pending`).
- Spielstärke (2026-12-23): in der Oberfläche nicht mehr einstellbar, auch nicht im Einstieg (dort zuletzt nur „Wie viel Zeit hast du am Tag?“). Startwert 800/1200 nach der Antwort oder die chess.com-Wertung, danach passt sie sich über Puzzles an.
- Gesperrte Stationen öffnen nach Lernfortschritt (`needSolid` aus `core/path.ts`): `lockHint` in `PathStrip.tsx` ist der gemeinsame Text; nur die nächste gesperrte zeigt „noch N“. In der Reise ohne Zahl („noch gesperrt“), weil ein Ort mehrere Stationen umfassen kann.
- Heute am ersten Tag (noch nie trainiert, `firstDay`): keine Zähler, kein Tagesziel, keine Tagesaufgaben, kein Serienschutz-Video, kein „Fortschritt & Sammlung“.
- Tippflächen mindestens 44 px (Schalter über `::after`).

## Reduziert (2026-12-21, Entwurf `docs/superpowers/specs/2026-12-21-reduzieren-effekte-design.md`)
- `features.ts`: `extras.on = false` blendet Geschenk, Tagesaufgaben, Truhe, Wochenrückblick und Herausforderung aus. Nichts gelöscht; Tests laufen mit `true` (`test/setup.ts`), `test/reduziert.test.tsx` mit `false`. Shop, Skins und Sammelalbum hängen an `sammlung.on` (Standard `true`, Tobias 2026-12-21; Blitz-Knopf öffnet dann den Shop, bei `false` die Rangliste).
- Blitze und Rangliste (Blitze, In Folge, Liga) sind immer an (Tobias 2026-12-21). Menü: Heute, Eröffnungen, Meine Partien, Rangliste; Einstellungen als Zahnrad auf Heute. Die Abschnitte oben zu Truhe, Geschenk und Tagesaufgaben gelten nur bei `extras.on`.
- Wappen (`components/Wappen.tsx`, reines SVG): `LigaWappen tier=0–4` (Holz, Bronze, Silber, Gold, Diamant) in der Liga-Kopfzeile, `FallenSiegel` für gemeisterte Fallen und `SeitenSiegel` für komplette Albumseiten im Sammelalbum.
- Errungenschaften: `ErfolgWappen familie stufe gesperrt` (Medaille, Rand Bronze/Silber/Gold, Gold mit Lorbeer, Farbe je Familie). Seite „Errungenschaften“ oben im Sammelalbum (erreichte antippbar → Feier nochmal). Feier `components/ErfolgFeier.tsx` liegt in App.tsx über allem (`zeigeErfolge`), geprüft nach jeder Runde, auf Heute und im Album; Medaille schlägt mit Nachfedern ein, Ring, Strahlen, Glanz, Konfetti, Ton `done` und Vibration im selben Moment (260 ms). Bei „weniger Bewegung“ nur Einblenden. Alle Medaillen zum Ausprobieren in `#/kit`.
- Heute (bei `extras.on = false`): Flamme mit „17 Tage“ immer im Kopf (vorgelesen „17 Tage in Folge“, ab 100 nur die Zahl), ×N (Karten in Folge) rechts neben „Training starten“ (Tobias 2026-12-21).
- Bei `extras.on = false` ist nur der Serienschutz der **Tage**-Serie aus (Flamme reine Anzeige, kein automatisches Retten). Der Serienschutz der **Karten**-Serie (×N, Schild, Video) bleibt (Tobias 2026-12-21).

## Aussehen (2026-12-22, Tobias: „nicht wie eine gevibecodete App“)
- Leitregel: Knöpfe und antippbare Karten haben unten eine Kante (`--edge`, beim Drücken sinken sie ein) wie ein Holzstein. Alles andere liegt flach mit dünnem Rand: kein Schatten, kein Verlauf, kein Schein im Hintergrund.
- Hell ist Morgenblau (`--bg #e6ecf5`), nicht mehr Beige; dunkel bleibt Nachtblau. `theme-color` in `index.html` muss dazu passen.
- Überschriften über Abschnitten: `.section-title` (normal geschrieben). Keine gesperrten Großbuchstaben, keine kleine Zeile über der Seitenüberschrift, kein farbiger Streifen links an Kästen, keine Emoji als Symbole (lucide oder eigenes SVG). `test/layout-css.test.ts` prüft das.
- Mehrere Zahlen: `.werte` (eine Fläche mit Trennlinien) statt gleicher Kästen. Nebensachen auf Heute: `.home-zeile` ohne eigene Karte. „Was ansteht“ als Satz: `components/heuteDran.ts`, Nullen fallen weg.
- Texte: kurze Sätze statt Gedankenstrich, Komma oder „und“ statt „·“, Lob nur von Gambi.
- Feste Reihen: Schriftstärke 700/800/900; Größen 10, 12, 13, 14, 15, 17, 20, 24, 30, 44; Ecken nur `--r-*`.
- Rundenende: Gambi groß mit Blase (kein Pokal), dann Titel, Satz, Werte.
- Kopf auf Heute: immer eine Zeile mit mindestens 12 px Abstand (Tobias 2026-12-22), geprüft in `e2e/home-kopf.spec.ts` (320–390 px, große Zahlen).
- Raster mit Texten darin: `minmax(0, 1fr)` und `min-width: 0`, sonst drückt ein langes Wort die Spalten aus dem Bild (Sammelalbum auf dem iPhone, `e2e/album.spec.ts`). Kartennamen in der Oberfläche immer durch `germanName`.
- Trainingskarte auf Heute: Überschrift, Dauer und „Fortschritt & Sammlung“ stehen mittig (Tobias 2026-12-22).
