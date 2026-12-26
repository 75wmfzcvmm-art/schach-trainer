# Entwurf: Datenschutz-Absatz „Spielerprofil“ (21.12.2026)

> **Eingebaut am 25.12.2026** in `datenschutz.html` der Website. Gültig ist nur noch der Text dort.

**Keine Rechtsberatung.** Entwurf zum Einbauen in die Datenschutzerklärung der Website
(Repository *zugzy-website*, Abschnitt „Rangliste (freiwillig)“). Vor dem Verkauf zusammen mit dem Rest prüfen lassen.

Gilt für `supabase/profil.sql`, `app/src/core/profil.ts` und das Profilblatt in der Rangliste (noch nicht committet).
Stimmt Tobias zu, dass diese Daten an den Server gehen? → bitte bestätigen, bevor die App hochgeladen wird.

## Text für die Website (nach dem Absatz zur Wochenliga einfügen)

> **Spielerprofil:** Wenn du bei der Rangliste mitmachst, können andere auf deinen Namen tippen und dein Profil
> sehen. Dafür schickt die App folgende Zahlen an unseren Server (Supabase): an wie vielen Tagen du trainiert hast,
> deine längste Serie an Tagen am Stück, wie viele Karten und wie viele Fallen du gemeistert hast und welche
> Errungenschaften du erreicht hast. Im Profil stehen außerdem deine insgesamt gesammelten Blitze, dein Rekord an
> Karten in Folge, deine aktuelle Serie an Tagen und deine Ligastufe – diese Angaben speichern wir für die Rangliste
> ohnehin. Das Profil ist für alle sichtbar, die die App benutzen, auch für Leute ohne eigenen Ranglisten-Namen.
> Welche Partien, Eröffnungen oder Fehler du hast, schicken wir nicht.
>
> Die Zahlen werden bei jeder Meldung ersetzt; alte Stände heben wir nicht auf. Wenn du deinen Ranglisten-Eintrag
> löschst (Einstellungen → „Aus der Rangliste löschen“ oder „Alle meine Daten löschen“), ist auch dein Profil weg.
> Es gilt dieselbe Rechtsgrundlage wie für die Rangliste (siehe oben). Die Rangliste und damit das
> Profil gibt es erst ab 16 Jahren.

## Was sich an anderer Stelle ändert

- Im Absatz zur Wochenliga steht bisher, dass Name und Wochenpunkte nur die eigene Gruppe sieht. Das bleibt so –
  die **Ligastufe** (Holz bis Diamant) ist ab jetzt aber im Profil für alle sichtbar. Den Satz dort entsprechend
  ergänzen: „Deine Ligastufe steht außerdem in deinem Profil.“
- Hinweis in der App beim Mitmachen (`LEADERBOARD_NOTE`): sagt jetzt, dass Name **und Profil** für alle sichtbar sind.
- App-Store-Angaben (`app-store-angaben.md`): Gameplay Content um die Profilwerte ergänzt.

## Offen

- Erledigt (Tobias 22.12.2026: „Hinweis einbauen“): Wer schon in der Rangliste ist, sieht in der Rangliste einmal
  „Neu: dein Profil“. Die Profilzahlen gehen erst nach „Verstanden“ an den Server; alternativ Namen löschen.

- Prüfen lassen, ob die Sichtbarkeit für Nicht-Teilnehmer so in Ordnung ist (bisher war die Liste auch ohne
  Namen über die Schnittstelle abrufbar; jetzt zeigt die App sie auch ohne Namen an).
