# App-Store-Angaben – Vorbereitung

Stand 12.12.2026. Rechts-Todo Punkte 18, 21 und 23. Keine Rechtsberatung.
Zahlen geprüft am 12.12.2026 aus `app/public/packs/index.json`: 16 Eröffnungen, 1.527 Karten
(710 Linien, 518 Schlüsselzüge, 257 „Falle vermeiden“, 42 „Falle bestrafen“). Vor dem Einreichen neu zählen.

## 1. Regeln für Store-Texte (Punkt 18)

- Nur Aussagen, die wir belegen können. Jede Zahl aus der aktuellen Version nachzählen.
- Keine Superlative ohne Beleg („Nr. 1“, „beste Schach-App“), keine Versprechen zur Wertung („+200 Elo garantiert“).
- Keine fremden Marken in Name, Untertitel oder Schlüsselwörtern. chess.com nur beschreibend nennen
  („lädt deine öffentlichen Partien von chess.com“) und mit dem Hinweis, dass Zugzy nicht verbunden ist.
- Keine gekauften oder geschenkten Bewertungen, keine Bewertung gegen Belohnung erbitten.
- Screenshots zeigen die echte App (keine Funktionen, die es nicht gibt).

## 2. Entwurf Store-Text (Deutsch)

**Name:** Zugzy – Schach-Eröffnungen
**Untertitel (max. 30 Zeichen):** Eröffnungen, die sitzen

**Beschreibung:**
Zugzy spielt deine Eröffnung bis zur entscheidenden Stelle vor – und du findest den richtigen Zug.
Wie bei Karteikarten kommt wieder, was noch hakt, und seltener, was du schon kannst.

- 16 Eröffnungen für Weiß und Schwarz mit über 1.500 Lernkarten: Hauptlinien, Schlüsselzüge und typische Fallen
- Lernt mit dir: Wiederholung nach dem FSRS-Verfahren, genau dann, wenn du eine Stellung fast vergessen hättest
- Deine eigenen Fehler: Zugzy lädt auf Wunsch deine öffentlichen chess.com-Partien und macht aus wiederholten Fehlern Karten
- Analyse auf deinem Gerät mit der Schach-Engine Stockfish – ohne Konto, ohne Tracking
- Grundlagen für Einsteiger und Erklärungen zu jeder Eröffnung
- Dein Lernstand bleibt auf deinem Gerät

Zugzy ist nicht mit chess.com verbunden. chess.com ist eine Marke von Chess.com, LLC.

## 3. Entwurf Store-Text (Englisch, für später)

**Subtitle:** Chess openings that stick
Zugzy plays your opening up to the critical moment – you find the right move. Like flashcards, what you struggle with comes back sooner and what you know comes back later.
- 16 openings for White and Black with more than 1,500 cards: main lines, key moves and typical traps
- Spaced repetition (FSRS)
- Your own mistakes: optionally import your public chess.com games
- On-device analysis with Stockfish – no account, no tracking
Zugzy is not affiliated with Chess.com.
(Voraussetzung: App und Erklärungen auf Englisch übersetzt.)

## 4. „App Privacy“-Angaben (Punkt 21)

Grundsatz: Kein Tracking (keine Werbung, keine Analyse-Dienste) → „Data Used to Track You“: **keine**.

| Fall | Datenart in App Store Connect | Verknüpft mit Nutzer | Zweck |
|---|---|---|---|
| Ohne Rangliste und ohne Konto | **Data Not Collected** | – | – |
| Eigene Rangliste (heutiger Stand) | Identifiers → **User ID** (Ranglisten-Name) | ja | App Functionality |
| | User Content → **Gameplay Content** (Trainingstage, Rekord, gesammelte Blitze, Wochenliga: Stufe, Gruppe, Wochenpunkte; Spielerprofil: Tage trainiert, längste Tage-Serie, gemeisterte Karten und Fallen, erreichte Errungenschaften – für alle sichtbar) | ja | App Functionality |
| Mit Konto (wenn eingeschaltet) | Contact Info → **Email Address** | ja | App Functionality |
| | User Content → **Other User Content** (gesicherter Lernstand) | ja | App Functionality |
| Game Center statt eigener Rangliste | in der Regel nichts zusätzlich (Apple-Dienst) | – | – |

Hinweise:
- Die chess.com-Abfrage geht vom Gerät direkt an chess.com und nicht an uns. Nach Apples Definition „erheben“ wir diese Daten nicht; trotzdem in der Datenschutzerklärung genannt.
- Der Prüfwert der IP-Adresse (Schutz vor Massen-Anmeldungen, 1 Tag) dient nur der Sicherheit. Beim Ausfüllen prüfen, ob Apple ihn unter „Other Data“ verlangt; im Zweifel angeben.
- Support-Mails schickt der Nutzer selbst aus seinem Mailprogramm – nicht über die App erhoben.

**Privacy-Manifest (PrivacyInfo.xcprivacy)** – beim Bau der Capacitor-App anlegen:
- `NSPrivacyTracking`: false, `NSPrivacyTrackingDomains`: leer.
- `NSPrivacyCollectedDataTypes`: wie Tabelle oben.
- „Required Reason APIs“ aus den genutzten Capacitor-Plugins übernehmen (z. B. UserDefaults → Grund `CA92.1`, Dateizeitstempel → `C617.1`), jeweils nach den Angaben der Plugins prüfen.

## 5. Altersfreigabe und Export (Punkt 23)

- **Altersfreigabe:** Fragebogen ehrlich ausfüllen. Keine Gewalt, kein Glücksspiel, keine Werbung. Die Rangliste mit
  frei gewählten Namen zählt als nutzergenerierter Inhalt; Meldefunktion und Sperrliste angeben. Die App ist für alle
  Altersgruppen nutzbar, die Rangliste selbst erst ab 16 (in der App abgefragt).
- **Nicht** in die Kinder-Kategorie einordnen (dort wären Rangliste, Links nach außen und Käufe ohne Elternsperre problematisch).
- **Export-Verschlüsselung:** nur Standard-HTTPS → in Info.plist `ITSAppUsesNonExemptEncryption` = `false`.

## 6. Weitere Pflichtangaben in App Store Connect

- Support-URL: https://zugzy.app/support.html
- Datenschutz-URL: https://zugzy.app/datenschutz.html
- Nutzungsbedingungen: Apples Standard-EULA oder https://zugzy.app/nutzungsbedingungen.html
- Händlerangaben (EU, DSA): Name, Adresse, Telefon, E-Mail – öffentlich sichtbar (siehe Impressum, Punkt 1)
- Bei In-App-Kauf: Knopf „Käufe wiederherstellen“ (Punkt 22)
