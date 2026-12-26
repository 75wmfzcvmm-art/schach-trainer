# Was Tobias tun muss: Start im App Store

Stand 25.12.2026. Von oben nach unten abarbeiten. Keine Rechtsberatung.

## 1. Heute (15 Minuten)

- [ ] **Supabase:** SQL Editor → New query → Inhalt von `supabase/melden.sql` einfügen → **Run**. Erwartet: „Success“. (Namen melden und sperren)
- [ ] **Danach die App hochladen:** GitHub Desktop → *schach-trainer* → „Push origin“. (Vorher muss committet sein, das mache ich auf dein Wort.)
- [ ] **Website hochladen:** GitHub Desktop → *zugzy-website* → „Push origin“. Eilig: Die Spielerprofile sind schon live, stehen aber noch nicht in der Datenschutzerklärung. Kurz gegenlesen: Es sind Zusagen in deinem Namen.
- [ ] **Apple-Developer-Konto** bestellen: developer.apple.com/programs, 99 € im Jahr. Die Freischaltung kann einige Tage dauern.

## 2. Entscheiden

- [ ] **Anschrift und Telefon:** eigene oder gemietete Anschrift? Du brauchst sie für Datenschutz, Impressum und Apple. Sag mir Bescheid, dann baue ich die Seiten fertig ([Vorlage](impressum-vorlage.md)).
- [ ] **Händler bei Apple (EU):** Ja oder nein? Wer mit der App Geld verdienen will, ist in der Regel Händler. Dann zeigt Apple Anschrift, Telefon und E-Mail öffentlich.
- [ ] **Profile okay?** Trainingstage, gemeisterte Karten und Errungenschaften sind für alle in der Rangliste sichtbar.
- [ ] **Version 1 so okay?** Nur iPhone, kostenlos, ohne Käufe, ohne Werbung, auf Deutsch. So habe ich es vorbereitet.

## 3. Vor dem Einreichen

- [ ] **Datenschutz und Nutzungsbedingungen prüfen lassen** (Anwalt oder Generator). Danach nehme ich „Entwurf“ heraus.
- [ ] **ElevenLabs:** Rechnungen für die Monate der Aufnahmen speichern. Sie belegen, dass du Gambis Stimme gewerblich nutzen darfst.
- [ ] **Hochladen:** Schritt für Schritt in [app-store-hochladen.md](app-store-hochladen.md).
- [ ] **Auf deinem iPhone testen** (Liste steht auch dort).
- [ ] **Texte und Bilder eintragen** aus [app-store-angaben.md](app-store-angaben.md), dann „Zur Prüfung einreichen“.

## 4. Empfohlen, hält den Start nicht auf

- [ ] **Zwei-Faktor-Anmeldung** bei GitHub, Supabase, Namecheap, Yahoo und Apple.
- [ ] **Supabase → Authentication → Providers:** „Email“ ausschalten. Die App nutzt keine Konten.
- [ ] **Mail an chess.com** schicken: [Entwurf](mail-chesscom-entwurf.md). Apple kann nach der Erlaubnis fragen.
- [ ] **Marke „Zugzy“** bei DPMA und EUIPO suchen (kostenlos, 10 Minuten).
- [ ] **VoiceOver** einmal durchgehen (20 Minuten).
- [ ] **DNSSEC** bei Namecheap: nur wenn du willst, sag mir Bescheid.

## 5. Nach dem Start, jeden Tag kurz

- [ ] **Gemeldete Namen ansehen:** Supabase → SQL Editor → `select * from public.lb_open_reports;` Apple erwartet, dass du schnell reagierst. Sperren: [Anleitung](supabase-einrichten.md), Abschnitt 4c.
- [ ] **support@zugzy.app** lesen.

## 6. Vor dem ersten Euro

- [ ] Gewerbe und Kleinunternehmerregelung mit Finanzamt oder Steuerberater klären.

## Das kann Apple trotzdem beanstanden

- **„Nur eine verpackte Webseite“ (4.2):** Alles liegt in der App, dazu Mitteilungen, Vibration und Offline-Training. Entscheiden wird Apple.
- **Stockfish (GPL):** im Store üblich, aber nicht ganz ohne Risiko. Lizenz und Quellcode-Links sind in der App.

## Erledigt

- [x] Supabase: `sicherheit.sql`, `liga.sql`, `profil.sql` sind live (geprüft 25.12.2026)
- [x] Supabase-Sicherheitsbericht geprüft (25.12.2026): Tabellen von außen gesperrt, eine Kleinigkeit behebt `melden.sql`
- [x] ElevenLabs: Plan „Creator“ ist aktiv (geprüft 25.12.2026)
- [x] Entschieden: eigene Rangliste, Stockfish bleibt
- [x] Website, HTTPS, Domain-Sperre, Mail-Weiterleitung, DMARC und CAA (Dezember 2026)
