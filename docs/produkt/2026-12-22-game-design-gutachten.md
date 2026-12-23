# Game-Design-Gutachten Zugzy (2026-12-22)

Blick eines Game-Designers aus einem großen Mobile-Studio auf die App, Stand nach den Commits vom 22.12.
Zweitmeinungen: DeepSeek und Nemotron, beide mit derselben Zusammenfassung. Gemini lief nicht, weil die Kommandozeile nicht mehr unterstützt wird. Codex war bis 7.1.2027 gesperrt.

## 1. Beurteilungsliste mit Bewertung (1–10)

| # | Kriterium | Frage dahinter | Note | Begründung |
|---|---|---|---|---|
| 1 | Kernspaß (Core Loop) | Macht die einzelne Karte Spaß? | 7 | Zug aufs Brett, sofortige Rückmeldung, goldener Ring, Fallen-Moment. Trickkarten ohne Lösung brechen das Muster „richtig = grün“ und sorgen für Reibung. |
| 2 | Klarheit / Lesbarkeit | Weiß man immer, was zu tun ist? | 7 | Ein großer Knopf auf „Heute“ und ein Aufgabensatz pro Karte. Viele Zähler (Flamme, ×N, Blitze, Liga) konkurrieren um Aufmerksamkeit. |
| 3 | Onboarding / erste 5 Minuten | Hat man in der ersten Sitzung ein Erfolgserlebnis? | 7 | Intro, Eröffnungswahl, am ersten Tag ein kleines Ziel und keine Zähler. Der erste „Aha“-Moment, etwa eine Falle zuschnappen lassen, ist nicht gesteuert. |
| 4 | Sitzungslänge / Respekt vor Zeit | Passt die Sitzung in eine Pause? | 8 | Etwa 30 s pro Karte, Zeitschätzung auf dem Knopf, Tagesziel einstellbar. |
| 5 | Kurzfristige Belohnung | Gibt es Rückmeldung pro Aktion? | 9 | Blitzflug, Serien-Feier, Konfetti, Töne, Gambi. Für eine Lern-App überdurchschnittlich. |
| 6 | Mittelfristiger Fortschritt | Sieht man über Tage, dass man weiterkommt? | 7 | Welten mit Orten, Weg am Rundenende, „noch N Karten bis X“. |
| 7 | Langfristige Meta-Progression | Gibt es ein Ziel über alle Eröffnungen hinweg? | 3 | Kein Rang und kein Level. Jede Welt endet für sich, danach bleibt nur FSRS-Pflicht. **Größte Lücke beim Spielgefühl.** |
| 8 | Rückkehr-Anlässe (Retention-Hooks) | Warum öffne ich die App morgen? | 3 | Es gibt Flamme und „Morgen wartet“, aber **keine Erinnerung**. Quests, Truhe und Geschenk sind ausgeschaltet. **Größte Lücke bei der Bindung.** |
| 9 | Sozial / Wettbewerb | Gibt es andere Menschen im Spiel? | 6 | Liga, Ranglisten und Profile sind da. Teilen und Herausforderungen fehlen (Herausforderung ist aus). |
| 10 | Wirtschaft (Blitze, Shop) | Lohnt sich Verdienen und Ausgeben? | 6 | Fibonacci-Auszahlung fühlt sich gut an, Skins sind schön. Darüber hinaus wird die Währung für nichts gebraucht. |
| 11 | Sammeln / Abschluss | Gibt es etwas zu vervollständigen? | 7 | Album, Medaillen in drei Stufen, Fallensiegel. |
| 12 | Juice / Polish | Fühlt es sich hochwertig an? | 8 | Eigene Zeichnungen, ruhige Bewegung, Unterstützung für „weniger Bewegung“. Haptik fehlt auf dem iPhone. |
| 13 | Charakter / Marke | Ist die App unverwechselbar? | 7 | Gambi, Welten als Reisen, Morgenblau. Die Stimme wird gerade ruhiger, das ist richtig. |
| 14 | Lerntiefe (USP) | Lernt man wirklich etwas? | 9 | Wiederholung nach FSRS, Merksätze, Erklärung am Brett, von Stockfish geprüfte Mittelspiel-Pläne. Stärker als die meisten Konkurrenten. |
| 15 | Inhalt / Menge | Reicht der Inhalt für Monate? | 8 | 16 Eröffnungen, 1.527 Karten. |
| 16 | Monetarisierung | Kann die App Geld verdienen? | 2 | Weder Kauf noch Werbung, nur ein Video-Platzhalter. Das Ziel Nebenverdienst ist so nicht erreichbar. |
| 17 | Technik / Verfügbarkeit | Läuft es überall zuverlässig? | 7 | PWA mit Offline-Betrieb und vielen Tests. Noch keine Store-App und kein Push. |

Durchschnitt: **6,5 / 10**. Lerntiefe und Polish sind stark, Bindung und Meta-Progression schwach.

## 2. Welche Kriterien sind am wichtigsten?

Für eine tägliche Gewohnheits-App, die nebenbei Geld verdienen soll, gilt diese Reihenfolge:

1. **Rückkehr-Anlässe (8).** Ohne Tag 2 und Tag 7 nützt alles andere nichts. Bindung ist der Multiplikator für jede spätere Einnahme.
2. **Langfristige Meta-Progression (7).** Sie gibt einen Grund, nach der ersten Welt weiterzumachen, und ist das „Ich werde besser“-Gefühl.
3. **Kernspaß (1).** Er muss stimmen, und das tut er schon weitgehend.
4. **Monetarisierung (16).** Wichtig erst, wenn 1–3 halten. Wer zu früh monetarisiert, verbrennt die Testpersonen.
5. **Onboarding (3).** Jeder Prozentpunkt mehr an Tag 1 zählt doppelt.

## 3. Was würde der App am meisten helfen? (Wirkung ÷ Aufwand)

| Hebel | Wirkung | Aufwand | Wahl |
|---|---|---|---|
| **Tägliche Erinnerung** ohne Server: Kalendertermin (.ics) mit Wunschzeit nach der Runde und in den Einstellungen | hoch: Kriterium 8 | klein, läuft auf dem iPhone ohne Push-Server | **jetzt** |
| ~~Spielerrang über alle Welten~~ (Bauer → … → Großmeister) | – | – | **verworfen** (Tobias 2026-12-23: „Den brauchen wir nicht.“) |
| **Täglich gratis Rätsel** (Idee, Tobias 2026-12-23): Bei chess.com kommen die Leute durchs Spielen selbst wieder und weil sie jeden Tag kostenlos Rätsel lösen können. Für Zugzy z. B. ein tägliches Eröffnungsrätsel (für alle gleich, in einer Runde lösbar) | hoch: Kriterium 8, der Grund wiederzukommen liegt im Inhalt statt in Zählern | mittel: Rätselauswahl je Tag, Anzeige auf „Heute“ | **merken**, noch nicht geplant |
| Trickkarten vorher ansagen | mittel: Kriterium 1 | klein | später (Karten-Chat) |
| Tagesaufgaben wieder an (`extras.on`) | mittel | sehr klein | bewusst nicht. Tobias hat am 21.12. aufgeräumt; das wäre eine Rolle rückwärts und braucht seine Entscheidung. |
| Web-Push | hoch | groß: VAPID-Schlüssel, Server, auf iOS nur als installierte PWA | nach der Store-App |
| Werbung mit Belohnung und Kauf eines Starter-Pakets | hoch fürs Geld | groß, braucht die Capacitor-App | nach dem Store-Start |

## 4. Pitch

> **„Jeden Tag ein Zug.“**
>
> Zugzy ist schon die schönste Art, Eröffnungen zu lernen. Was fehlt, ist **ein Grund, morgen wiederzukommen**. Den soll der Inhalt liefern, nicht ein weiterer Zähler: so wie bei chess.com, wo das Spielen selbst und das tägliche Gratis-Rätsel die Leute zurückholen.
>
> 1. **Dein Termin mit Gambi.** Nach der Runde fragt die App einmal: „Soll ich dich morgen erinnern?“ Du wählst eine Uhrzeit, und Zugzy legt einen täglichen Termin in deinem Kalender an, ganz ohne Konto, Server oder Push-Erlaubnis. Das funktioniert auch auf dem iPhone.
> 2. **Ankunft auf der Reise.** Erreichst du einen neuen Ort, fährt die Figur am Rundenende hin, der Ort deckt sich auf, und ein Banner sagt „Neuer Ort erreicht“. Der Fortschritt wird sichtbar, ohne neue Zahlen.
> 3. **Später: das Rätsel des Tages** (siehe Hebel-Tabelle).
>
> Ein Spielerrang über alle Welten war im ersten Entwurf vorgesehen; Tobias hat ihn am 23.12. verworfen.

## 5. Umsetzung (dieser Durchgang)

- Ankunft am neuen Ort: `components/OrtAnkunft.tsx`, `JourneyMap arrivedAt` am Rundenende.
- Erinnerung: `core/reminder.ts` (erzeugt .ics, Tests), Knopf am Rundenende und in den Einstellungen.
- Agenten: siehe Bericht im Chat.
