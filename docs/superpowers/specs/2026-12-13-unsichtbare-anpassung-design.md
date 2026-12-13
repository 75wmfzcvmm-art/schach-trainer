# Unsichtbare Anpassung – Design (13.12.2026)

Status: **von Tobias freigegeben am 13.12.2026.**

## Warum
Jeder soll mit dem Gefühl aus der App gehen: „Wow, ich bin richtig gut.“ Dafür passt sich die App still an, wie gut jemand ist, wie schnell er lernt und was ihn antreibt.

**Tobias' Vorgaben (13.12.2026)**
- Nicht fragen, sondern am Spielverhalten erkennen, was jemand am liebsten macht.
- Unterscheiden, wie gut jemand wirklich ist und wie gut er lernt.
- Wer schnell lernt: etwas schwerer. Wer langsam lernt: besser erklären, eindeutiger machen, mehr helfen.
- Alles unterbewusst.

## Ziele, Nicht-Ziele
- **Ziel:** Etwa 8 von 10 Karten gelingen fehlerfrei. Jede Einheit fängt leicht an und hört mit einem Erfolg auf.
- **Kein Ziel:** künstliche Intelligenz, Auswertung auf einem Server, neue Kartentexte (eigenes Vorhaben im Bereich Karten).
- **Darf nicht passieren:** erfundenes Lob, falsche Bewertungen, versteckte Funktionen, Druck oder Vorwürfe. Der Nutzer darf nie merken, dass ihm geholfen wird, aber angezeigte Zahlen stimmen immer.

## Stand heute
- Spielstärke (600–2400) ändert sich nur durch Motiv-Puzzles und schaltet Stationen frei. Das bleibt so.
- Eröffnungskarten haben keine Schwierigkeit.
- Je Karte gibt es einen Lernstand, aber **keinen Verlauf** über Versuche, Hilfen oder Zeit. Den brauchen wir.
- Das Startfeld wird schon heute unauffällig markiert: nach dem ersten Fehler oder wenn 2 der letzten 3 Karten nicht fehlerfrei waren.
- Falsche Karten wandern ans Ende. Dadurch endet eine Einheit oft mit der schwersten Karte.

## Ansätze
1. **Feste Regeln auf dem Gerät (empfohlen):** wenige verständliche Regeln, testbar, ohne Server, sofort wirksam.
2. **Auswertung auf dem Server:** könnte aus vielen Nutzern lernen. Braucht aber Einwilligung, Datenschutzarbeit und viele Nutzer.
3. **Nur die Wiederholungsabstände anpassen:** wenig Arbeit, verändert aber weder Hilfe noch Gefühl.

## Teil 1: Beobachten
Ein kleines Protokoll auf dem Gerät, höchstens die letzten 300 Einträge und 60 Tage:
- **Je Karte (nur der erste Durchgang am Tag, auch über mehrere Einheiten):** Zeitpunkt, Karten-ID, Kartentyp, neu oder Wiederholung, Tage seit der letzten Wiederholung, Zahl der Fehler, Hilfe gezeigt, Lösung angesehen, Dauer, **gelenkt** (Anfangs-, Schluss- oder Trostkarte).
  Als Hilfe zählt jede Markierung vor dem ersten Versuch, auch die heutige nach 2 von 3 fehlerhaften Karten.
- **Je Einheit:** Beginn, Dauer, gelöste Karten, beendet oder abgebrochen, nach dem Tagesziel weitergemacht.
- **Je Ansicht, die jemand selbst öffnet:** Analyse, Meine Fehler, Rangliste, Reise, Shop. Nur Zähler pro Tag.

Das Protokoll geht **nicht** in Sicherung oder Konto-Abgleich. Auf einem neuen Gerät lernt die App neu. „Alle Daten löschen“ löscht es mit.

## Teil 2: Lerntempo
Berechnet aus den letzten 80 Karten (erst 40, in der Simulation sprang die Stufe damit bis zu 10-mal im Monat), frühestens ab 15. Davor gilt „mittel“.

| Messung | Gewicht |
|---|---|
| Wiederholungen, die nach mindestens einem Tag fehlerfrei sitzen | 70 % |
| Neue Karten, die beim ersten Versuch fehlerfrei gelingen | 30 % |

**Nicht gemessen** werden gelenkte Karten, Karten mit Hilfe vor dem ersten Versuch, Trick-Karten und Motiv-Puzzles. Sonst würde die Hilfe ihr eigenes Ergebnis verbessern und sich gleich wieder abschalten, und schwerere Karten würden schnelle Lerner zurückstufen.
Damit auch bei „ruhig“ genug gemessen wird, bleibt jede dritte neue Karte ohne sofortige Markierung.

Fehlt eine Messung, zählt die andere allein. Ergebnis von 0 bis 1, Wechsel höchstens einmal pro Tag und nur zur Nachbarstufe:

| Wechsel | bei |
|---|---|
| mittel → ruhig | unter 0,62 |
| ruhig → mittel | ab 0,70 |
| mittel → schnell | ab 0,88 |
| schnell → mittel | unter 0,80 |

Die Stufe wird einmal am Tag berechnet und überall gleich benutzt. Sie liegt getrennt von den Einstellungen, damit sie nicht in Sicherung oder Abgleich landet. Dauer zählt bewusst nicht: Langsam nachdenken ist kein langsames Lernen.

## Teil 3: Was sich ändert

| | ruhig | mittel (wie heute) | schnell |
|---|---|---|---|
| Neue Karten pro Tag | × 0,6 | × 1 | × 1,3 |
| Startfeld unauffällig markiert | bei 2 von 3 neuen Eröffnungskarten sofort, sonst nach 1. Fehler | wie heute | erst nach 2. Fehler |
| Zielfeld zusätzlich markiert | nach 2. Fehler | nie | nie |
| „Zug zeigen“ | ab 2 Fehlern (zusätzlich zu „Nochmal“) | ab 3 Fehlern | ab 3 Fehlern |
| Nach einem Fehler | erst eine leichte Karte, dann Wiederholung | wie heute | wie heute |
| Karten, bei denen der übliche Trick nicht geht | 10 % | 15 % | 25 % |

- Fehler meint Fehler beim aktuellen Zug. Motiv-Puzzles werden nie sofort markiert, und mit Hilfe gelöste Puzzles ändern die Spielstärke nicht.
- Die Einstellung des Nutzers wird nie überschrieben, der Faktor gilt nur für den Tagesplan. Mindestens 1 neue Karte pro Tag, außer der Nutzer hat 0 eingestellt.
- Hat der Nutzer den Anteil der Trick-Karten selbst verstellt, gilt sein Wert. Der gespeicherte Standardwert 15 % gilt als nicht verstellt.
- Ein Fehler bleibt ein Fehler. Eine fehlerfreie Karte mit sofortiger Markierung wird für den Lernplan als „schwer“ statt „gut“ gewertet und kommt deshalb früher wieder.
- Wiederholungen werden nie weggelassen. Damit sie sich nicht stauen, gibt es bei „ruhig“ ab 20 und bei „mittel“ ab 40 fälligen Karten an diesem Tag keine neuen („mittel“: Tobias, 13.12.2026). Wer selbst „Noch N neue Karten“ wählt, bekommt sie trotzdem.
- Rekord, Karten in Folge, Rangliste und Blitze zählen wie heute, also auch Karten mit Hilfe (Tobias, 13.12.2026).

## Teil 4: Anfang und Ende jeder Einheit
- **Sicher** heißt: heute fällig, zuletzt nicht falsch, höchste Stabilität im Lernplan.
- **Anfang:** die sicherste Karte.
- **Ende:** die zweitsicherste wird zurückgehalten und kommt ganz zum Schluss, auch nach den Wiederholungen falscher Karten. Die Fortschrittsanzeige zählt sie von Anfang an mit.
- **Neulinge** haben noch keine sicheren Karten. Bei ihnen beginnt die Einheit mit der kürzesten neuen Karte, und am Schluss kommt eine heute schon fehlerfrei gelöste Karte noch einmal, ohne Wertung.
- Einheiten unter 4 Karten bleiben wie heute.

## Teil 5: Ehrlicher Stolz am Schluss
Der Abschluss zeigt **einen** Satz, den ersten, der zutrifft:
1. „Diese Falle ging zuletzt schief. Heute sofort richtig!“
2. „Nach 12 Tagen Pause noch gewusst.“ (längster Abstand, ab 7 Tagen)
3. „6 Karten in Folge fehlerfrei.“ (ab 5)
4. „2 neue Karten gleich beim ersten Mal.“
5. „Heute drangeblieben. Das zählt.“

Der Satz stützt sich immer auf echte Ergebnisse. Für 1, 2 und 4 zählen nur Karten ohne Hilfe. Satz 1 vergleicht mit dem Ergebnis vor der heutigen Wertung. Alle Zahlen von heute bleiben.

## Teil 6: Was jemanden antreibt
Punkte aus den letzten 14 Tagen, ein Ereignis verliert nach 7 Tagen die Hälfte seines Werts.

| Typ | Punkte | Beispiel auf „Heute“ |
|---|---|---|
| Ehrgeizig | Analyse oder Meine Fehler geöffnet 2, eigenen Fehler geübt 1, chess.com-Name eingetragen einmalig 3 | „3 Fehler aus deinen Partien warten“ |
| Sammler | Reise oder Shop geöffnet 2, Skin gekauft oder angelegt 3 | „Noch 40 Blitze bis zum Einhorn“ |
| Wettkämpfer | Rangliste geöffnet 2, nach dem Tagesziel weitergemacht 1 | „Noch 4 Karten bis zu deinem Rekord“ |
| Ritual | Trainingstag 1, zur gewohnten Zeit (± 1 Stunde) zusätzlich 1 | „Tag 23. Noch 5 Minuten bis zum Tagesziel“ |
| Gelegenheit | Einheit unter 4 Minuten 1, Rückkehr nach 3 oder mehr Tagen 3 | „Nur 2 Minuten: 3 Karten“ |

- Pro Ansicht zählt höchstens ein Öffnen am Tag. Gewohnte Zeit ist die mittlere Startzeit (Median) der letzten 14 Tage, ab 4 Einheiten.
- **Ein** fester Platz auf „Heute“ unter dem Tagesziel. Die ersten 5 Trainingstage wechseln sich alle Typen ab, die gerade etwas zu zeigen haben.
- Danach kommt an 2 von 3 Tagen der stärkste Typ, sonst der zweite. Der stärkste wechselt höchstens einmal pro Woche.
- Hat ein Typ nichts Wahres zu zeigen, rückt der nächste nach. Reise und Shop kommen erst dazu, wenn es sie gibt.
- Nichts anderes auf der App verschwindet oder wird umsortiert.

## Reihenfolge beim Bauen
1. Protokoll und Lerntempo, ohne sichtbare Wirkung.
2. Hilfe, neue Karten, Anfang und Ende der Einheit.
3. Satz am Schluss.
4. Platz auf „Heute“.

Jeder Schritt lässt sich einzeln veröffentlichen.

## Prüfen
- Regeln als reine Funktionen mit festen Beispielspielern testen: schnell, mittel, langsam, unregelmäßig, ganz neu.
- Simulation über 30 Tage: Wiederholungen dürfen sich nicht stauen, kein Hin- und Herspringen zwischen den Stufen.
- Alle Grenzwerte stehen an einer Stelle und sind erste Schätzungen. Vor dem Festlegen mit 3 bis 5 echten Testern ausprobieren.

## Datenschutz
Alles bleibt auf dem Gerät, nichts geht an einen Server. Trotzdem ein kurzer Absatz in der Datenschutzerklärung (Bereich Recht) und eine ehrliche Zeile in den Einstellungen: „Zugzy passt Tempo und Hilfen an dein Training an.“ Im Training selbst wird die Anpassung nicht erwähnt.

## Von Tobias entschieden
**Karten mit Hilfe zählen für Rekord und Rangliste**, wie heute. Würde die Zahl bei markierten Karten stehen bleiben, fiele die Hilfe auf. Der Nachteil: Wer mehr Hilfe bekommt, schafft leichter einen Rekord.

**Abschaltbar:** In den Einstellungen gibt es „Training an mich anpassen“. Aus heißt: Stufe „mittel“, Protokoll und Stufe gelöscht, nichts Neues wird aufgezeichnet.

## Von Claude entschieden
Grenzwerte und Faktoren, kein Abgleich des Protokolls zwischen Geräten, die Zeile in den Einstellungen (ehrlich, ohne im Training darauf hinzuweisen), keine neuen Karten ab 20 fälligen bei „ruhig“.
