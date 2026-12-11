# Design: Pfad statt Liste

Stand: 2026-12-11 · freigegeben von Tobias („Passt“)

## Absicht

Die Startseite zeigt heute je Eröffnung nur eine Zeile „x von y gemeistert“. Tobias möchte, dass sich Lernen wie ein Kurs anfühlt (Duolingo): Stationen auf einem Weg, sichtbar vorankommen, ein Abzeichen am Ende. Der Weg soll **nicht nur zeigen, sondern steuern**: Man lernt eine Variante, bevor die nächste kommt.

## Ziele

- Je Eröffnung ein Weg aus Stationen (Varianten), häufigste zuerst.
- Neue Karten kommen aus der aktuellen Station; Wiederholungen bleiben unverändert.
- Stufen je Station: offen → gelernt → sitzt → gemeistert.
- Abzeichen je Eröffnung: Bronze (alles gelernt), Silber (alles sitzt), Gold (alles gemeistert).
- Station antippen: Name, Fortschritt, Idee der Variante.
- „Dein Weg“ ersetzt die Liste „Aktiv trainiert“ auf der Startseite.

## Nicht-Ziele

- Keine harte Sperre: Die nächste Station wartet nicht, bis die aktuelle „sitzt“ (das dauert Tage bis Wochen und würde neue Karten blockieren).
- Kein Üben einer einzelnen Station auf Knopfdruck, kein Überspringen von Stationen.
- Keine Feier, kein Ton und keine Speicherung beim Erreichen eines Abzeichens (wird live berechnet; Feier ist eine spätere Aufgabe).
- Grundlagen-Lektionen werden keine Stationen; ihre Zeile auf der Startseite bleibt.
- Eigene Fehler (my_mistake) gehören zu keinem Weg.

## Anti-Ziele

- Das Training darf nicht schlechter werden: fällige Wiederholungen, Tageslimit, ähnliche Stellungen nach ihrer Grundkarte und das Mischen der Eröffnungen bleiben genau wie heute.
- Keine Änderung an Karten oder Paketen.

## Ansätze

- **A – Weg zeigt nur an.** Wenig Umbau, aber Stationen werden kreuz und quer fertig. Verworfen von Tobias.
- **B – Weg steuert die neuen Karten (gewählt).** Neue Karten der aktuellen Station zuerst; die nächste Station ist dran, sobald alle Karten der aktuellen einmal gesehen wurden.
- **B mit harter Sperre bis „sitzt“.** Verworfen, weil nach wenigen Tagen keine neuen Karten mehr kämen.

## Entscheidungen

### Stationen (rein, in `core/path.ts`)
- Grundlage sind die Karten einer Eröffnung, die zur Auswahl passen (`matchesSelection`, also gewählte Kartentypen und Varianten). Karten mit `baseId` (ähnliche Stellungen) zählen zur Station ihrer Grundkarte.
- Eine Variante mit mindestens **3** Grundkarten wird eine Station. Kleinere Varianten gehen in die Station mit dem nächstkürzeren Namen („A: B, C“ → „A: B“ → „A“, wie die Ideen-Suche); gibt es keine, in die letzte Station **„Seltene Abzweigungen“**.
- Reihenfolge: nach Anzahl Karten absteigend, bei Gleichstand nach Name; „Seltene Abzweigungen“ immer zuletzt.

### Stufe einer Station
- **offen:** mindestens eine Grundkarte noch nie gesehen.
- **gelernt:** alle Grundkarten gesehen. Ähnliche Stellungen zählen hier nicht mit, weil der Scheduler sie erst nach allen Grundkarten und höchstens eine je Muster und Tag vergibt – sonst bliebe die Station tagelang „aktuell“, obwohl die neuen Karten schon aus der nächsten kommen (Entscheidung bei der Umsetzung).
- **sitzt / gemeistert** und die Zählungen nutzen alle Karten.
- **sitzt:** alle mindestens Stufe „Sitzt“ (`stageOf`).
- **gemeistert:** alle „Gemeistert“.
- **Aktuelle Station** = erste offene Station. Sind alle gelernt, gibt es keine aktuelle.

### Steuerung (`core/scheduler.ts`)
- Die neuen Grundkarten werden je Eröffnung nach Stationsrang sortiert (stabile Sortierung, innerhalb einer Station Paketreihenfolge), danach wie bisher zwischen den Eröffnungen gemischt. Ähnliche Stellungen folgen weiter ihrer Grundkarte.
- Dadurch kommt automatisch die nächste Station dran, sobald die aktuelle ausgeschöpft ist, auch innerhalb einer Sitzung.

### Abzeichen
- Bronze, wenn alle Stationen mindestens gelernt sind, Silber bei sitzt, Gold bei gemeistert. Sonst noch keins (grauer Kreis am Wegende).

### Startseite „Dein Weg“
- Je aktiver Eröffnung: Kopfzeile mit Name und Farbe sowie dem Abzeichen-Kreis, darunter ein waagrecht wischbarer Pfad aus runden Stationen, verbunden mit Linien, am Ende das Abzeichen. Die aktuelle Station wird beim Laden in die Mitte gescrollt und ist hervorgehoben.
- Stationssymbole: offen = leerer Kreis (aktuelle mit Ring), gelernt = Haken, sitzt = gefüllter Kreis, gemeistert = Krone.
- Unter dem Pfad der deutsche Name der aktuellen Station.
- Antippen einer Station öffnet ein Blatt (`Sheet`) mit Name, Stufe, „x von y sitzen“, „x von y gemeistert“ und der Idee der Variante (`ideaFor`, sonst Plan der Eröffnung).

## Dem Bauenden überlassen

- Genaue Maße, Farben und Animation der Stationen (im Stil der bestehenden Karten, Tokens aus `tokens.css`).
- Wie die Ideen auf der Startseite geladen werden (dynamischer Import wie im Training).
- Barrierefreiheit: jede Station ist ein Knopf mit Name und Stufe als Beschriftung.
