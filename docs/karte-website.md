# Bereich: Website zugzy.app
Stand: 2026-12-26. Eigenes Repo `~/Projekte/zugzy-website` (GitHub Pages, Domain per `CNAME`).
**Alles in jenem Repo ist öffentlich abrufbar – dort keine Notizen ablegen.**

Dateien: `index.html` (Start), `support.html` (Hilfe), `datenschutz.html`, `nutzungsbedingungen.html` (Entwurf), `404.html`, `assets/`.

## Regeln
- Jede Seite hat eine strenge CSP (`script-src 'none'`): kein JavaScript, keine Inline-Styles.
- Fußzeile (Links) auf allen Seiten gleich halten.
- Datenschutz, Nutzungsbedingungen und Hilfe gelten für Web-App **und** iPhone-App (Stand 26.12.2026, mit Konto). Neue Daten, Fristen oder Funktionen dort nachtragen. „Entwurf“ bleibt stehen, bis die Texte geprüft sind.
- Kurz schreiben. Ansehen über einen lokalen Server, nicht per `file://` (sonst fehlt die Gestaltung).
- Die App verlinkt diese Seiten (`app/src/ui/notices.ts`) – Dateinamen nicht umbenennen.
- DNS bei Namecheap (SPF, DMARC, CAA gesetzt, DNSSEC aus). support@zugzy.app leitet weiter, kann nicht senden.
- Veröffentlichen: Commit, dann Push über GitHub Desktop.
