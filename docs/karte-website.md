# Bereich: Website zugzy.app
Stand: 2026-12-27. Eigenes Repo `~/Projekte/zugzy-website` (GitHub Pages, Domain per `CNAME`).
**Alles in jenem Repo ist öffentlich abrufbar – dort keine Notizen ablegen.**

Dateien: `index.html` (Start), `support.html` (Hilfe), `datenschutz.html`, `nutzungsbedingungen.html` (Entwurf), `404.html`, `assets/`.
Start zeigt echte Bilder der App (`assets/training-hell.jpg`, `-dunkel.jpg`; erzeugt mit `ROH=1` und `SCHEMA=dark` in `app/scripts/store-bilder.mjs`). Logo flacher Springer (`symbol.svg`), Figur Gambi (`gambi.svg`), Farben wie `tokens.css` der App.

## Regeln
- Jede Seite hat eine strenge CSP (`script-src 'none'`): kein JavaScript, keine Inline-Styles.
- Fußzeile (Links) auf allen Seiten gleich halten.
- Datenschutz, Nutzungsbedingungen und Hilfe gelten für Web-App **und** iPhone-App (Stand 26.12.2026, mit Konto). Neue Daten, Fristen oder Funktionen dort nachtragen. „Entwurf“ bleibt stehen, bis die Texte geprüft sind.
- Wege wie „Einstellungen → Mehr Einstellungen → Daten“ stehen in Hilfe, Datenschutz und Nutzungsbedingungen. Verschiebt sich etwas in der App, hier mitziehen und beides zusammen hochladen.
- Kurz schreiben. Ansehen über einen lokalen Server, nicht per `file://` (sonst fehlt die Gestaltung).
- Die App verlinkt diese Seiten (`app/src/ui/notices.ts`) – Dateinamen nicht umbenennen.
- DNS bei Namecheap (SPF, DMARC, CAA gesetzt, DNSSEC aus). support@zugzy.app leitet weiter, kann nicht senden.
- Veröffentlichen: Commit, dann Push über GitHub Desktop.
