# Was Tobias selbst tun muss

Gesammelt aus der Arbeit am 12.12.2026. Diese Liste wird weiter ergänzt. Abhaken mit `[x]`.
Details zu den Rechtsfragen stehen in [rechtliches-todo.md](rechtliches-todo.md).

## Jetzt, damit die fertigen Änderungen live gehen

- [ ] **Supabase-SQL ausführen:** Im Supabase-Dashboard → SQL Editor → New query den Inhalt von
  `supabase/sicherheit.sql` einfügen und **Run** drücken. Erwartet: „Success“. (Rangliste ab 16, Begrenzung.)
- [ ] **Gleich danach die App hochladen:** In GitHub Desktop das Repository *schach-trainer* committen und
  „Push origin“. (Die alte App-Version kann nach dem SQL keine neuen Namen mehr anlegen.)
- [ ] **Website hochladen:** In GitHub Desktop das Repository *zugzy-website* committen und pushen
  (Datenschutz ergänzt, Nutzungsbedingungen, CSP, Hinweis „nicht mit chess.com verbunden“).
- [ ] **Nutzungsbedingungen gegenlesen:** Entwurf auf zugzy.app/nutzungsbedingungen.html (Haftung, Regeln
  der Rangliste, deutsches Recht). Vor dem Verkauf zusammen mit der Datenschutzerklärung prüfen lassen.
- [ ] **Datenschutz-Texte gegenlesen:** Auf zugzy.app/datenschutz.html stehen jetzt Zusagen in deinem Namen,
  z. B. dass Support-Mails nach Erledigung gelöscht werden und dass Yahoo dein Postfach ist. Stimmt das so?

## Spielerprofile in der Rangliste (21.12.2026)

Wer in der Rangliste auf einen Namen tippt, sieht dessen Profil (Zahlen und Errungenschaften).
- [ ] **Zuerst Supabase, genau in dieser Reihenfolge** (SQL Editor → New query → Inhalt einfügen → **Run**,
  erwartet jeweils „Success“): 1. `supabase/sicherheit.sql` (falls oben noch nicht erledigt),
  2. `supabase/liga.sql` (die Liga-Liste liefert jetzt die Spieler-Kennung mit), 3. `supabase/profil.sql`.
- [ ] **Entscheiden:** Einverstanden, dass diese Profilzahlen an den Server gehen und für alle sichtbar sind?
  Und reicht für Leute, die schon in der Rangliste sind, der Text auf der Website – oder soll die App ihnen
  einmal einen Hinweis zeigen? (Den neuen Hinweis in der App sieht sonst nur, wer sich neu anmeldet.)
- [ ] **Erst danach die App hochladen** (GitHub Desktop: committen, „Push origin“).
- [ ] **Datenschutzerklärung der Website ergänzen:** Entwurf in
  [datenschutz-profil-entwurf.md](datenschutz-profil-entwurf.md) (keine Rechtsberatung) – im Repository
  *zugzy-website* einbauen lassen und pushen, am besten gleichzeitig mit der App.

## Sicherheit deiner Zugänge (wichtigster Schutz)

- [ ] **Zwei-Faktor-Anmeldung** einschalten bei: GitHub, Namecheap, Supabase, Yahoo (und später Apple).
- [ ] **Namecheap:** Domain-Sperre („Registrar Lock“) für zugzy.app einschalten.
- [ ] **Supabase → Authentication → Providers:** Ist „Email“ an? Solange Konten in der App ausgeschaltet sind,
  ausschalten – sonst kann jeder über die Schnittstelle Konten anlegen und Mails verschicken lassen.
- [ ] **Supabase → Database → Advisors → Security:** einmal laufen lassen und mir die Meldungen zeigen
  (keine Schlüssel kopieren, nur die Texte der Meldungen).
- [ ] **DNSSEC** bei Namecheap: nur wenn du willst – sag mir Bescheid, dann schalte ich es ein.

## E-Mail

- [ ] **Weiterleitung testen:** Von einer *Nicht-Yahoo*-Adresse eine Mail an support@zugzy.app schicken,
  15–30 Minuten warten, auch im Spam-Ordner nachsehen.
- [ ] **Mail an chess.com** (rechtliche Absicherung der Abfragen): Entwurf liegt in
  [mail-chesscom-entwurf.md](mail-chesscom-entwurf.md). Von deiner Adresse an legal@chess.com schicken.

## Entscheidungen, die nur du treffen kannst

- [ ] **Impressum:** eigene Adresse oder gemietete Anschrift (ca. 10–20 €/Monat)? Dazu Telefonnummer für den
  App Store. Vorlage zum Ausfüllen: [impressum-vorlage.md](impressum-vorlage.md). (Rechts-Todo 1)
- [ ] **Rangliste im App Store:** Game Center oder eigene Rangliste behalten? (Rechts-Todo 19)
- [ ] **Stockfish im App Store:** behalten (GPL, Quellcode-Hinweis) oder ersetzen? (Rechts-Todo 3)
- [ ] **ElevenLabs:** Mit welchem Plan wurden Gambis Stimme und das Video erzeugt? Im kostenlosen Plan ist
  kommerzielle Nutzung nicht erlaubt. (Rechts-Todo 4)
- [ ] **Datenschutzerklärung rechtlich prüfen lassen:** Generator (z. B. eRecht24) oder Anwalt (ca. 200–500 €).
- [ ] **Markenrecherche** „Zugzy“ bei EUIPO und DPMA (kostenlos online, ca. 10 Minuten).

## Testen und gegenlesen

- [ ] **VoiceOver-Test:** Auf dem iPhone VoiceOver einschalten (Einstellungen → Bedienungshilfen) und einmal
  Einstieg, Training, Analyse und Einstellungen durchgehen. Auffälliges notieren. (ca. 20 Minuten)
- [ ] **Lernstand-Übernahme** auf deinem iPhone prüfen: Ist nach dem Update noch alles da? (tasks/todo.md, Phase 4)
- [ ] **Store-Texte gegenlesen:** Entwurf in [app-store-angaben.md](app-store-angaben.md).

## Vor dem ersten Euro

- [ ] **Gewerbe anmelden** und Kleinunternehmerregelung mit Finanzamt/Steuerberater klären.
- [ ] **Apple-Developer-Konto** (99 €/Jahr) und ggf. **Google-Play-Konto** (25 € einmalig).
- [ ] **Händlerangaben** für den App Store (Adresse, Telefon, E-Mail – öffentlich, EU-Pflicht).

## Erledigt

- [x] Website zugzy.app veröffentlicht, HTTPS, Domain bei GitHub bestätigt (12.12.2026)
- [x] Weiterleitung support@zugzy.app → Yahoo angelegt (12.12.2026, Zustellung noch ungetestet)
- [x] DMARC- und CAA-Eintrag für zugzy.app (12.12.2026)
