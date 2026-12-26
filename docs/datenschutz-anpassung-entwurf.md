# Entwurf: Datenschutz-Absatz zur Anpassung

> **Eingebaut am 25.12.2026** in `datenschutz.html` der Website. Gültig ist nur noch der Text dort.

Stand 13.12.2026. **Nur Entwurf, nicht veröffentlicht.** Keine Rechtsberatung.
Gehört zu `docs/superpowers/specs/2026-12-13-unsichtbare-anpassung-design.md`.

## Text für zugzy.app/datenschutz.html

Einfügen nach „Speicherung auf deinem Gerät“:

> **Anpassung an dein Training**
>
> Zugzy passt an dein Training an, wie viel Hilfe du bekommst, wie viele neue Karten kommen und wie schwer sie sind. Dafür führt die App auf deinem Gerät ein Trainingsprotokoll. Darin steht:
>
> - je Karte: wann du sie geübt hast, welche Karte es war, ob sie neu war oder wie lange die letzte Wiederholung her ist, wie viele Fehler du gemacht hast, ob du Hilfe bekommen oder die Lösung angesehen hast, ob die App sie als leichte Karte ausgesucht hat und wie lange du gebraucht hast,
> - je Trainingseinheit: Beginn, Dauer, Zahl der gelösten Karten, ob du sie beendet und ob du nach dem Tagesziel weitergemacht hast,
> - je Tag: wie oft du „Analyse“, „Meine Fehler“ und „Rangliste“ geöffnet hast.
>
> Aus den Angaben zu deinen Karten berechnet die App höchstens einmal am Tag eine von drei Stufen für dein Lerntempo. Wie oft du Ansichten öffnest, fließt derzeit nicht ein. Wir wollen damit später passende Vorschläge auf der Startseite zeigen. Das Protokoll enthält höchstens 300 Karten und 300 Trainingseinheiten. Einträge, die älter als 60 Tage sind, werden nicht mehr verwendet und beim nächsten Training gelöscht.
>
> Protokoll und Stufe bleiben auf deinem Gerät. Wir bekommen sie nicht, und sie sind weder in deiner Sicherungsdatei noch im Konto-Abgleich enthalten. Nur wenn die App nicht mehr startet und du selbst eine Rettungsdatei herunterlädst, stehen sie mit darin. Unter Einstellungen → Daten → Alle meine Daten löschen entfernst du beides.
>
> Du kannst die Anpassung unter Einstellungen → Training → Training an mich anpassen jederzeit ausschalten. Dann löscht die App Protokoll und Stufe, führt kein neues Protokoll und trainiert mit dir im mittleren Lerntempo weiter.

Solange es keine Konten gibt, den Konto-Abgleich weglassen („… und sie sind nicht in deiner Sicherungsdatei enthalten“).

## Zusatz: Blitze (Entwurf 17.12.2026)

Gilt für die Commits 8716e60 bis c5bfe6c (noch nicht gepusht). Einfügen nach „Anpassung an dein Training“:

> **Blitze**
>
> Für gelöste Karten bekommst du Blitze. Damit schaltest du in der App Skins für deine Figuren frei. Blitze kann man nicht mit Geld kaufen. Auf deinem Gerät speichert die App dafür dein Guthaben, wie viele Blitze du insgesamt gesammelt hast, deine gekauften und angelegten Skins, ob du das Startgeschenk geöffnet hast und je Tag, wie viele Karten du gelöst hast, wie viele Blitze du bekommen hast und wie viele es ohne Ausgleich gewesen wären. Außerdem speichert sie die daraus berechnete Stufe für deinen Ausgleich. Tage, die älter als 60 Tage sind, werden bei der nächsten Gutschrift gelöscht.
>
> Wie viele Blitze es pro Karte gibt, berechnet die App einmal am Tag aus deinen letzten 14 Tagen: Wer weniger trainiert, bekommt etwas mehr pro Karte. Du bekommst nie weniger als den Grundwert, und es gibt keinen Zufall. Schaltest du „Training an mich anpassen“ aus, gibt es diesen Ausgleich nicht mehr: Dann bekommen alle für dieselbe Leistung gleich viele Blitze. Die zuletzt berechnete Stufe bleibt gespeichert und gilt wieder, wenn du den Schalter einschaltest.
>
> Diese Angaben sind in deiner Sicherungsdatei enthalten. Wir bekommen sie nicht. Nur wenn du bei der Rangliste mitmachst, geht die Zahl deiner insgesamt gesammelten Blitze an die Rangliste (siehe unten). Unter Einstellungen → Daten → Alle meine Daten löschen entfernst du sie.

**Schalter: von Tobias am 17.12.2026 entschieden („Ja, auch Blitze“), gebaut (am Code geprüft 17.12.2026, noch nicht committet).** Der Schalter „Training an mich anpassen“ soll auch die Blitze steuern. Aus heißt: ohne Vorsprung (nur Grundwerte), Ausschalten bringt also nie mehr Blitze (Tobias, 17.12.2026). Die Tageswerte bleiben, weil Guthaben und Shop-Schätzung sie brauchen. Danach passt die Einstellungszeile „Zugzy passt Tempo, Hilfen und Blitze an dein Training an.“ Der Absatz oben darf erst online, wenn das gebaut ist, und muss spätestens mit dem Push der Blitze online sein.

**Rangliste (20.12.2026, Tobias: „Ja, beides“, App-Commit e354d38):** Wer mitmacht, meldet die insgesamt gesammelten Blitze an Supabase (`lb_players.total_blitze`), für alle sichtbar. Der Abschnitt „Rangliste“ der Website nennt das (Website-Commit 9eb08d1). `docs/app-store-angaben.md`: Gameplay Content um „gesammelte Blitze“ ergänzt. Vor dem App-Push erst `supabase/sicherheit.sql` in Supabase ausführen.

**Später beachten:**
- Konten: Die Blitze-Angaben sind in der Sicherungsdatei und damit im Konto-Abgleich. Sobald Konten eingeschaltet werden, gehen sie an Supabase. Dann den Satz „Wir bekommen sie nicht“ ändern und `docs/app-store-angaben.md` prüfen.
- Echtes Geld: Sollen Blitze oder Skins je gegen Geld verkauft werden, vorher neu prüfen. Ein Preis, der sich nach dem Verhalten richtet, muss dann offengelegt werden ([Art. 246a § 1 Abs. 1 Satz 1 Nr. 6 EGBGB](https://www.gesetze-im-internet.de/bgbeg/art_246a__1.html), gelesen 17.12.2026). Dazu kommen die Apple-Regeln für In-App-Käufe.

## Zusatz: Wochenliga (Entwurf 20.12.2026)

Gilt für `supabase/liga.sql` und `app/src/core/league.ts` (Stand 20.12.2026, nicht committet). Tobias hat am 20.12.2026 zugestimmt, dass diese Daten an den Server gehen. Auf der Website in den Abschnitt „Rangliste (freiwillig)“ einfügen, nach dem ersten Absatz:

> **Wochenliga:** Wenn du mit deinem Ranglisten-Namen in einer Woche Blitze sammelst, kommst du automatisch in eine Gruppe von höchstens 20 Spielern der Wochenliga. Dafür speichern wir je Woche deine Ligastufe, deine Gruppe, die Summe deiner Blitze in dieser Woche, wann du in der Woche dazugekommen bist und ob du auf- oder abgestiegen bist, dazu deine aktuelle Ligastufe. Deinen Namen und deine Wochenpunkte sehen nur die anderen Spieler deiner Gruppe. Die Angaben zu einer Woche löschen wir nach vier Wochen. Wenn du deinen Ranglisten-Eintrag löschst, ist auch alles zur Wochenliga weg. In die Wochenliga kommst du erst, wenn du bestätigt hast, dass du mindestens 16 bist.

Am SQL geprüft (20.12.2026):

| Aussage | Ergebnis |
|---|---|
| Gespeicherte Felder | ✅ `league_members`: week, tier, grp, points, joined_at, result; `lb_players.league_tier` |
| Sichtbar nur für die eigene Gruppe | ✅ `league_standings` liefert nur die Gruppe des Fragenden; Tabellen für `anon` gesperrt |
| Löschen mit dem Eintrag | ✅ `on delete cascade` (`league_tier` steht in `lb_players` selbst) |
| Ohne Altersbestätigung keine Gruppe | ✅ `age_required` |
| Gruppengröße höchstens 20 | ✅ `count(*) < 20` beim Beitritt |
| Nach vier Wochen gelöscht | ✅ seit 20.12.2026 bei jedem Liga-Aufruf (Anfang von `league_rollover`), nicht nur beim Wochenwechsel. Ruft niemand mehr die Liga auf, bleiben Altdaten bis zum nächsten Aufruf liegen; es kommen dann aber auch keine neuen dazu |

**Rechtsgrundlage:** Wie bei der Rangliste. Neu ist, dass man **ohne eigenen Schritt** in eine Gruppe kommt und anderen dort angezeigt wird. Wer bei der Rangliste mitmacht, ist schon öffentlich sichtbar. Trotzdem bei der rechtlichen Prüfung fragen, ob ein eigener Hinweis oder ein Austritt aus der Liga nötig ist. Empfehlung: In der App beim ersten Ligaeintritt kurz zeigen, dass man jetzt in einer Gruppe steht.

**App-Store-Angaben:** Keine neue Datenart. Die Wochenpunkte sind „Gameplay Content“, die Stufe gehört dazu.

**Werbe-Video (gesehen 20.12.2026):** `VideoPause.tsx` ist heute ein Platzhalter ohne fremde Dienste. Der Kommentar dort sagt „später durch echte Belohnungswerbung ersetzen“. Das wäre eine große Änderung: Werbe-Anbieter (meist Tracking), Einwilligung (§ 25 TDDDG, DSGVO), App Tracking Transparency bei Apple, „Data Used to Track You“, Altersfreigabe und Jugendschutz. Vorher unbedingt in diesem Bereich prüfen lassen.

## Am Code geprüft (13.12.2026)

| Aussage | Ergebnis |
|---|---|
| Nur auf dem Gerät | ✅ `practiceLog` und `tempo` liegen im Meta-Speicher, kein Versand gefunden |
| Nicht in der Sicherung | ✅ `exportBackup()` nimmt sie nicht mit |
| „Alle meine Daten löschen“ | ✅ löscht die ganze Datenbank |
| Höchstens 300 Karten und 300 Einheiten | ✅ `LOG_MAX_CARDS`, `LOG_MAX_SESSIONS`. Für Ansichten gilt nur die 60-Tage-Grenze |
| Schalter „Training an mich anpassen“ | ✅ gebaut (6571d3c), von Anfang an eingeschaltet. Aus: Protokoll samt Ansichtszählern und Stufe gelöscht, nichts Neues, Stufe „mittel“ |
| Höchstens 60 Tage alt | ⚠️ Alte Einträge verschwinden erst beim nächsten Schreiben. Wer die App nicht öffnet, behält sie. Der Text oben sagt es so |
| Rettungsdatei | ⚠️ `guard.js` exportiert die ganze Datenbank, also auch das Protokoll. Im Text genannt |

## Offen vor der Veröffentlichung

**Braucht das Speichern eine Einwilligung?** [§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html) (gelesen 13.12.2026) gilt auch für Daten, die das Gerät nie verlassen. Ohne Einwilligung darf nur gespeichert werden, was für den ausdrücklich gewünschten Dienst „unbedingt erforderlich“ ist.
- **Kartenprotokoll:** gut begründbar, wenn die Anpassung als Teil des Trainings erkennbar ist. Sicher ist das nicht.
- **Zähler für geöffnete Ansichten:** schwerer begründbar. In Schritt 1 und 2 werden sie noch für nichts gebraucht.

Empfehlung:
1. **Ansichtszähler:** Empfohlen war, sie erst mit Teil 6 einzubauen. **Tobias hat am 13.12.2026 entschieden, sie zu behalten.** Das Restrisiko nach § 25 TDDDG bleibt, weil sie noch für nichts gebraucht werden. Bei der rechtlichen Prüfung ausdrücklich nennen.
2. **Schalter in den Einstellungen** („Training an mich anpassen“): **von Tobias am 13.12.2026 entschieden und gebaut** (Commit 6571d3c). Jeder Push auf `main` veröffentlicht die App: Der Absatz oben muss spätestens zusammen mit diesem Commit online gehen. Ein Schalter, der von Anfang an eingeschaltet ist, ersetzt keine Einwilligung, gibt dem Nutzer aber die Wahl.
3. Den Punkt bei der geplanten rechtlichen Prüfung der Datenschutzerklärung mit vorlegen.

**Teil 6 („Was jemanden antreibt“) ist hier nicht abgedeckt.** Dort werden Nutzer nach ihrem Verhalten in Typen eingeteilt. Vor dem Bau den Absatz erweitern und die Einwilligung erneut prüfen. Dasselbe gilt, falls die Anpassung auch Blitze oder Preise steuern soll.

## App-Store-Angaben

`docs/app-store-angaben.md` muss für diese Funktion **nicht geändert** werden. Laut [Apple](https://developer.apple.com/app-store/app-privacy-details/) (gelesen 13.12.2026) gelten Daten, die nur auf dem Gerät verarbeitet werden, nicht als „collected“. Das ändert sich, sobald das Protokoll, die Stufe oder etwas daraus Abgeleitetes an einen Server geht.
