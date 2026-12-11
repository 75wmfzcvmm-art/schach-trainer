# Lernplan: Fragebogen, Zeit pro Tag und Grundlagen-Lektionen

Stand: 2026-12-11 · Aufgabe 5 der Liste aus der Bestandsaufnahme (docs/produkt/2026-12-09-bestandsaufnahme.md, Abschnitt 2 Punkt 1)

## Warum

Der Muster-Trainer soll in den App Store und wie Duolingo funktionieren: Man sagt beim Start, wer man ist und wie viel Zeit man hat, und die App richtet jeden Trainingstag danach aus. Heute fragt der erste Start nur nach Eröffnungen und Karten pro Tag. Alle Spieler werden gleich behandelt, auch absolute Eröffnungs-Anfänger, die Begriffe wie „Zentrum“ oder „Entwicklung“ nicht kennen.

Tobias' Vorgaben:
- Der Plan soll jeden Trainingstag prägen, nicht nur der Einstieg schöner sein.
- Es muss einen Anfänger-Weg geben, „bei dem wirklich alles erklärt wird“. Anfänger kennen die Schachregeln, aber nichts über Eröffnungen.
- Wochenplan zunächst als Variante A (Trainingstage und Minuten) gewählt. **Danach geändert (Tobias, 2026-12-11):** keine Auswahl der Trainingstage. Man trainiert jeden Tag, ohne Wahl. Übrig bleibt die Zeit pro Tag.
- Die Rangliste bewertet „Karten in Folge richtig“, nicht die Tage in Folge. So ist es bereits umgesetzt; es ändert sich nichts.
- Anfänger bekommen empfohlene Eröffnungen vorausgewählt: Weiß Italienische Partie, Schwarz Skandinavische Verteidigung (von Tobias bestätigt).
- Grundlagen als kurze Lektionen im Folien-Stil (Variante 1), nicht als Karten im Training.

## Ziele

1. Neuer Fragebogen beim ersten Start: Erfahrung, Eröffnungen, Minuten pro Tag.
2. Fünf Grundlagen-Lektionen für Anfänger, die vor dem ersten Training kommen und danach für alle unter „Grundlagen“ erreichbar bleiben.
3. Zeit pro Tag und Erfahrung lassen sich in den Einstellungen ändern.

## Nicht-Ziele

- Kein Tagesthema („Mo neue Züge, Mi Fallen“): Variante B wurde verworfen.
- Kein Pfad oder Kurs über Wochen. Das ist Aufgabe 6.
- Keine Schachregeln-Lektionen: Anfänger kennen die Regeln.
- Keine Erinnerungen (Push): Das ist Aufgabe 8.
- Gambi spricht in den Lektionen vorerst nicht, es gibt nur Text. Neue Sprachaufnahmen wären ein eigener ElevenLabs-Auftrag.
- Die Frage „Ziel“ aus der Bestandsaufnahme entfällt, weil sie in Variante A nichts verändern würde.

## Anti-Ziele (wäre ein Fehlschlag, auch wenn es technisch läuft)

- Ein Anfänger tippt sich durch Lektionen, die Fachbegriffe benutzen, ohne sie zu erklären.
- Der Fragebogen ist so lang, dass man vor dem ersten Zug abspringt. Ziel: höchstens 3 Frage-Bildschirme (Erfahrung, Eröffnungen, Zeit pro Tag); Willkommen und Home-Bildschirm-Hinweis zählen nicht mit, Lektionen auch nicht.
- Bestehende Nutzer werden durch den neuen Fragebogen geschickt oder verlieren Einstellungen.

## Ansätze (entschieden)

**Wochenplan**
- A) Trainingstage und Minuten, Startseite und Serie richten sich danach. Zuerst gewählt, dann von Tobias auf **„jeden Tag, nur Minuten wählbar“** reduziert.
- B) Wie A, aber mit festem Thema je Tag. Verworfen, weil zu starr.
- C) Kurs mit fester Reihenfolge über Wochen. Verworfen, weil es mit Aufgabe 6 (Pfad) zusammenfällt.

**Grundlagen**
- 1) Eigene kurze Lektionen als Folien mit Brett, Text und einer Mini-Aufgabe am Ende. **Gewählt.** Schnell gebaut, die Texte bleiben unter Kontrolle, und Grundlagen müssen nicht wiederholt werden.
- 2) Lektionen als Karten im FSRS-Training. Verworfen: Generator und Kartenformat müssten geändert werden, und Wiederholungen sind für Grundbegriffe unnötig.

## Gestaltung

### Fragebogen (ersetzt den heutigen Schritt „Wie viel pro Tag?“)

Reihenfolge der Bildschirme:
1. **Willkommen.** Bleibt wie heute.
2. **„Wie gut kennst du Eröffnungen?“** Zwei große Knöpfe:
   - „Ich fange gerade an“ (Erfahrung `beginner`)
   - „Ich kenne schon ein paar“ (Erfahrung `known`)

   Darunter klein und optional: „chess.com-Name eingeben“. Ist ein Name eingegeben, holt die App die Wertung und markiert einen Knopf vor: Schnellschach-Wertung (rapid) unter 1000 bedeutet „fange an“, sonst „kenne schon“. Der Spieler kann umentscheiden. Der Name wird als `chesscomUser` gespeichert, wie heute in den Einstellungen. Ohne Netz oder bei unbekanntem Namen wird nichts vorgewählt, mit einem kurzen Hinweis.
3. **„Was spielst du?“** Wie heute. Bei Erfahrung `beginner` sind Italienische Partie (Weiß, `italian-game-white`) und Skandinavische Verteidigung (Schwarz, `scandinavian-defense-black`) vorausgewählt und mit „Für Anfänger empfohlen“ markiert. Der Spieler kann sie abwählen oder andere dazunehmen.
4. **„Wie viel Zeit hast du am Tag?“** Drei Knöpfe: 5, 10 oder 15 Minuten. Darunter steht klein: „Am besten jeden Tag – so bleibt es hängen.“
5. **Home-Bildschirm-Hinweis.** Bleibt wie heute.
6. Nur bei Erfahrung `beginner`: Danach startet die erste Lektion statt der Startseite.

### Jeden Tag

- Es gibt keine Trainingstage zur Auswahl. Die Serie zählt wie bisher Tage in Folge, Serienschutz wie bisher.
- Neue Einstellung `experience`: `"beginner" | "known"`, Standard `"known"`.

### Grundlagen-Lektionen

Fünf Lektionen mit je 3 bis 4 Folien. Jede Folie zeigt ein Brett mit einer Stellung, optional Pfeile oder markierte Felder, eine Überschrift und 1 bis 3 kurze Sätze. Am Ende kommt eine Mini-Aufgabe: Der Spieler zieht auf dem Brett. Ein richtiger Zug wird gelobt. Bei einem falschen erklärt ein Satz, warum, und der Spieler versucht es nochmal. Nach dem dritten Fehlversuch wird die Lösung gezeigt.

1. **Das Zentrum.** Die vier Mittelfelder, warum Bauern dort Platz schaffen. Aufgabe: einen Zentrumsbauern ziehen.
2. **Entwicklung.** Springer und Läufer raus, bevor man angreift. Aufgabe: eine Leichtfigur entwickeln.
3. **Königssicherheit und Rochade.** Warum der König in der Mitte gefährdet ist. Aufgabe: rochieren.
4. **Nicht zweimal mit derselben Figur.** Tempo verlieren. Aufgabe: die neue Figur statt der schon gezogenen.
5. **Die Dame nicht zu früh.** Sie wird gejagt und man verliert Zeit. Aufgabe: einen Entwicklungszug statt eines Damenausflugs.

Regeln für die Texte:
- Keine Fachwörter ohne Erklärung beim ersten Vorkommen.
- Du-Form wie in der übrigen App.
- Gambi erscheint als Figur mit Sprechblase. Die Komponente `Coach` gibt es schon.

Erreichbarkeit:
- Anfänger sehen nach dem Fragebogen Lektion 1. Am Ende jeder Lektion gibt es „Nächste Lektion“ oder „Zum Training“.
- Ein Eintrag **„Grundlagen“** mit Haken für erledigte Lektionen ist für alle erreichbar. Er steht auf der Startseite unter der Trainingskarte, solange noch nicht alle Lektionen erledigt sind, und danach in den Einstellungen.
- Gespeichert wird, welche Lektionen erledigt sind (Meta-Eintrag `lessonsDone`). Das geht in die Sicherung mit.

### Erklärungen für Anfänger im Training

Die vorhandenen Zug-Erklärungen (notes, 150 bis 220 je Eröffnung) benutzen Begriffe wie „Zentrum“, „entwickelt“, „Fesselung“ und „Gabel“. Für `beginner` werden bekannte Begriffe in diesen Texten antippbar und zeigen eine Ein-Satz-Erklärung. Dafür gibt es ein kleines Glossar im Code mit etwa 12 Begriffen. Für `known` bleibt alles wie heute.

### Bestehende Nutzer

- Wer schon eingerichtet ist (Meta `onboarded` oder gewählte Eröffnungen), sieht den Fragebogen nicht.
- Für bestehende Nutzer gilt `experience: "known"`. Damit ändert sich für sie nichts, bis sie es in den Einstellungen anpassen.
- In den Einstellungen gibt es einen neuen Abschnitt **„Lernplan“** mit Zeit pro Tag, Erfahrung und dem Link „Grundlagen“.

## Einschränkungen

- PWA (Preact, Vite), Daten nur auf dem Gerät (IndexedDB), keine Konten.
- Tests: vitest und Playwright, alles grün vor dem Abschluss.
- Sicherung: Neue Felder gehen über `settings` automatisch mit. `lessonsDone` muss ausdrücklich in die Sicherung, und alte Sicherungen ohne diese Felder müssen weiter funktionieren.
- chess.com-API ohne Schlüssel (öffentliche Endpunkte, wie in `core/chesscom.ts`).
- Rangliste und Supabase bleiben unverändert.
- Karten und Pakete werden nicht verändert.

## Entscheidungen nach der Builder-Prüfung (Claudes Festlegungen, von Tobias prüfbar)

- **Was „Minuten pro Tag“ steuert:** Tagesziel (`dailyGoal` = Minuten × 2 Karten) **und** neue Karten pro Tag (`newPerDay` = 3 / 5 / 8 bei 5 / 10 / 15 Min.). Fällige Wiederholungen werden nicht gekappt, weil sonst der Lernplan (FSRS) aus dem Takt gerät. Die Startseite zeigt weiter die echte Schätzung.
- **Einstellungen „Lernplan“ für bestehende Nutzer:** Die Minuten-Knöpfe zeigen die nächstliegende Stufe. Erst ein Tippen ändert `dailyGoal` und `newPerDay`. Die bisherigen feineren Regler (Tagesziel, neue Karten) bleiben in den Einstellungen für alle, die es genauer wollen.
- **Begriffe in den Erklärungen:** Glossar-Begriffe werden nur beim ersten Vorkommen je Erklärung antippbar.

## Dem Umsetzer überlassen

- Genaue Stellungen (FEN) und Pfeile je Folie, solange sie die Lektionsinhalte oben zeigen.
- Aufbau der Lektionsdaten (TypeScript-Daten im Code ist naheliegend) und der Komponente.
- Optik im bestehenden Stil (Tokens, Button, Panel, Coach).

## Offene Punkte

Keine.
