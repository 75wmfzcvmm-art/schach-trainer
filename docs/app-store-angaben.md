# App Store: Texte und Angaben zum Einfügen

Stand 26.12.2026, Version 2.0.0. Keine Rechtsberatung. Gilt mit eingeschaltetem Konto ([Anleitung](anmeldung-einrichten.md)). Ohne Konto: Zeilen mit „Konto“ weglassen.
Gezählt am 02.01.2027 aus `app/public/packs/index.json`: 30 Eröffnungen, 2.464 Karten. Vor jeder neuen Version neu zählen.

## Texte (Deutsch)

| Feld | Text |
|---|---|
| Name (30) | Zugzy – Schach-Eröffnungen |
| Untertitel (30) | Fallen, Pläne, eigene Fehler |
| Werbetext (170) | Zugzy spielt vor, du findest den Zug. Ein paar Minuten am Tag, und deine Eröffnung sitzt. |
| Schlüsselwörter (100) | taktik,italienisch,sizilianisch,caro kann,damengambit,skandinavisch,lernen,training,puzzle,anfänger |
| Copyright | 2026 [dein Name] |

**Beschreibung:**

Zugzy spielt deine Eröffnung bis zur entscheidenden Stelle vor. Du findest den Zug.

• 30 Eröffnungen für Weiß und Schwarz, über 2.400 Karten
• Fallen stellen und Fallen ausweichen
• Neue Züge erst sehen, dann selbst spielen
• „Warum?“ zeigt dir jede Idee am Brett
• Was hakt, kommt öfter. Was sitzt, seltener.
• Lernreisen, Sammelalbum und Skins für deine Figuren
• Auf Wunsch: Übungskarten aus deinen chess.com-Partien
• Rangliste und Wochenliga ab 16, freiwillig
• Konto ab 16, freiwillig: dein Lernstand auf allen Geräten

Kostenlos. Ohne Werbung, ohne Tracking. Trainieren klappt offline und ohne Konto. Dein Lernstand bleibt auf deinem iPhone, außer du legst ein Konto an oder machst bei der Rangliste mit.

Zugzy ist nicht mit chess.com verbunden.

## Adressen und Einordnung

| Feld | Eintrag |
|---|---|
| Support-URL | https://zugzy.app/support.html |
| Marketing-URL | https://zugzy.app |
| Datenschutz-URL | https://zugzy.app/datenschutz.html |
| Lizenzvertrag | Apples Standard-EULA |
| Kategorie | Bildung, zweite: Spiele (Brettspiel) |
| Preis | Kostenlos, keine In-App-Käufe |
| Länder | Deutschland, Österreich, Schweiz (App ist nur auf Deutsch, später mehr) |
| Inhalte Dritter | Ja, mit den nötigen Rechten (Stockfish, Figuren und Daten mit Lizenz; eigene Partien von chess.com auf Wunsch) |
| Bundle-ID | `app.zugzy` |
| Kinder-Kategorie | Nein (Rangliste, Links nach außen) |

## App-Datenschutz (App Privacy)

„Erfasst ihr Daten?“ **Ja.** Tracking: **nein.** Zweck überall nur **App-Funktionalität**.

| Datenart | Was | Mit Identität verknüpft |
|---|---|---|
| Kontaktinfo → E-Mail-Adresse | Konto | ja |
| Kontaktinfo → Name | Konto: schickt Google mit, wir nutzen ihn nicht | ja |
| Kennungen → Benutzer-ID | Konto; Ranglisten-Name und zufällige Kennung | ja |
| Benutzerinhalte → Gameplay-Inhalte | Konto: Lernstand; Rangliste: Blitze, Rekord, Trainingstage, Liga, Profil | ja |
| Benutzerinhalte → Andere Benutzerinhalte | Konto: eigene Karten, Einstellungen, chess.com-Name | ja |
| Benutzerinhalte → Kundensupport | gemeldete Namen | ja |
| Andere Daten | Konto: Zeit, IP-Adresse und Gerätetyp der Anmeldung, Profilbild-Adresse von Google; Rangliste: Prüfwert der IP-Adresse, 1 Tag | ja |

Dasselbe steht in `app/ios/App/App/PrivacyInfo.xcprivacy`. Beides immer zusammen ändern.

## Altersfreigabe

Ehrlich beantworten, Apple rechnet die Stufe aus:

| Frage | Antwort |
|---|---|
| Nutzergenerierte Inhalte | Ja (Ranglisten-Namen; Filter, Melden und Blockieren vorhanden) |
| Chat, Nachrichten | Nein |
| Werbung | Nein |
| Glücksspiel | Nein |
| Lootboxen | Nein. Die Wochen-Truhe gibt einen zufälligen Skin, lässt sich aber nicht kaufen, auch nicht mit Blitzen. Kommen Käufe dazu: neu prüfen. |
| Wettbewerbe | Ja, selten (Rangliste und Wochenliga, ohne Preise) |
| Gewalt, Sexuelles, Drogen, Medizin | Nein |
| Altersabfrage in der App | Ja, für Rangliste und Konto (ab 16) |

## Hinweise für die Prüfer (Englisch, in „App Review Information“ einfügen)

> Zugzy is a chess opening trainer in German. All training works without an account.
>
> Optional account (Settings, "Konto"): Sign in with Apple, Google or an email code; it backs up progress to other devices. Tick "Ich bin mindestens 16 Jahre alt" first. Sign out and delete the account in the same place ("Konto löschen"); this also revokes the Sign in with Apple connection.
>
> Start: choose "Weiter", pick an opening, then "Training starten" on the first tab.
>
> Leaderboard ("Rangliste", last tab): optional. Users confirm they are 16 or older, agree to the terms (no offensive names) and pick a nickname. Nicknames are filtered. To report or block, tap a name in the list: "Name melden" (report) and "Blockieren" (block). We review reports and hide offending names. Contact: support@zugzy.app.
>
> Delete all data: Settings (gear on the first tab), "Alle meine Daten löschen".
>
> "Meine Partien" is optional and loads the user's own public games from the public chess.com API, directly from the device. Zugzy is not affiliated with Chess.com.
>
> All training content, voice and the chess engine are bundled and work offline. Native features: daily local notification (optional), haptics, share sheet for backups.
>
> The chess engine is Stockfish 19 (GPLv3), using the unmodified stockfish.js 19.0.1 build. License text and source links: Settings, "Lizenzen".

Dazu dein Name, deine Telefonnummer und E-Mail als Ansprechpartner.

## Bildschirmfotos

Fertig in [store/bilder](store/bilder/): 6,3 Zoll (1206 × 2622) und 6,9 Zoll (1320 × 2868), je 6 Bilder mit einem kurzen Satz. Namen und Lernstand sind erfunden.
Reihenfolge im Store: 3 Training, 2 Reise, 1 Heute, 4 Eröffnungen, 6 Skins, 5 Rangliste.
Neu erzeugen: `app/scripts/store-bilder.mjs` (Anleitung oben in der Datei).

## Regeln für alle Store-Texte

- Nur belegbare Aussagen, Zahlen vorher nachzählen. Keine Superlative, keine Elo-Versprechen.
- Fremde Marken nicht in Name, Untertitel oder Schlüsselwörter. chess.com nur beschreibend, mit „nicht verbunden“.
- Keine gekauften oder belohnten Bewertungen.

## Eigene Lizenzvereinbarung (wegen Stockfish)

App Store Connect → App-Informationen → Lizenzvereinbarung → „Eigene“, alle Länder. Apple erlaubt eigene Texte ([Standard-EULA](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/)). Mindert den Konflikt mit der GPL, beseitigt ihn nicht. Keine Rechtsberatung.

> Zugzy is free software, licensed under the GNU General Public License, version 3 or (at your option) any later version (https://www.gnu.org/licenses/gpl-3.0.html). You may use, copy, modify and redistribute it under that license. As between you and the provider of Zugzy, the GPL prevails over any conflicting term. Zugzy includes the chess engine Stockfish (GPL v3). Source code: https://github.com/75wmfzcvmm-art/schach-trainer. Zugzy comes without any warranty, to the extent permitted by law. This agreement is between you and the provider of Zugzy, not Apple. Apple is not responsible for the app, its maintenance or any claims relating to it. Apple and its subsidiaries are third-party beneficiaries of this agreement and may enforce it.
