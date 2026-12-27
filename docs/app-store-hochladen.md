# iPhone-App bauen und hochladen

Stand 26.12.2026. Voraussetzung: Apple-Developer-Konto ist aktiv, [anmeldung-einrichten.md](anmeldung-einrichten.md) ist erledigt.

## Einmal einrichten

1. Datei `app/.env.ios.local` anlegen (landet nie auf GitHub; genau dieser Name, sonst treffen auch Tests die echte Rangliste). Die Werte stehen in Supabase unter Project Settings → API Keys:

   ```
   VITE_SUPABASE_URL=…
   VITE_SUPABASE_ANON_KEY=…
   VITE_ACCOUNTS=google,apple
   ```

   Nur den öffentlichen Schlüssel nehmen („publishable“ oder „anon“). **Nie** „secret“ oder „service_role“.
2. Xcode → Settings → Accounts: mit deiner Apple-ID anmelden.
3. `app/ios/App/App.xcodeproj` öffnen → Ziel „App“ → Signing & Capabilities → dein Team wählen. „Sign in with Apple“ muss dort stehen.
4. Auf appstoreconnect.apple.com → Apps → „+“ → Neue App: iOS, Name „Zugzy – Schach-Eröffnungen“, Sprache Deutsch, Bundle-ID `app.zugzy`, SKU `zugzy`.

## Jede Version

1. Versionsnummer in `app/package.json` und in Xcode gleich setzen. In Xcode die Build-Nummer um 1 erhöhen. (Beim ersten Mal ist alles schon gesetzt: 2.0.0, Build 1.)
2. Im Ordner `app` bauen (bricht ab, wenn etwas fehlt):

   ```bash
   /usr/local/bin/node scripts/ios-build.mjs
   ```
3. Xcode: oben „Any iOS Device“ wählen → Product → Archive → Distribute App → App Store Connect.
4. App Store Connect → TestFlight: auf dem eigenen iPhone installieren und die Liste unten durchgehen.
5. Texte, Bilder und Angaben aus [app-store-angaben.md](app-store-angaben.md) eintragen → „Zur Prüfung einreichen“.

## Auf dem echten iPhone prüfen

- [ ] Start, Einstieg, eine Trainingsrunde, Ton und Gambis Stimme
- [ ] Vibration beim Zug
- [ ] Erinnerung einschalten, kommt sie?
- [ ] Sicherung speichern und wieder laden
- [ ] Rangliste: Name anlegen, anderen Namen melden, blockieren, freigeben
- [ ] Konto: anmelden mit Apple und Google, abmelden, App neu starten, Konto löschen
- [ ] „Meine Partien“ mit deinem chess.com-Namen
- [ ] Datenschutz-Link und „Problem melden“ öffnen Safari und Mail
- [ ] Bewertungsfrage: nach guten Runden an drei Tagen (aus Xcode gestartet erscheint sie, in TestFlight nie)
- [ ] Dunkelmodus
- [ ] Flugmodus: Training läuft weiter
- [ ] „Alle meine Daten löschen“

## Nie ändern

- Bundle-ID `app.zugzy`, sonst ist es für Apple eine neue App.
- `iosScheme` und `hostname` in `app/capacitor.config.json`: Der Lernstand hängt an `capacitor://localhost`.
