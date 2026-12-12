# Bereich: Website zugzy.app
Stand: 2026-12-12. Eigenes Repo `~/Projekte/zugzy-website` (GitHub Pages, Domain per `CNAME`).
**Alles in jenem Repo ist öffentlich abrufbar – dort keine Notizen ablegen.**

Dateien: `index.html` (Start), `support.html` (Hilfe), `datenschutz.html`, `nutzungsbedingungen.html` (Entwurf), `404.html`, `assets/`.

## Regeln
- Jede Seite hat eine strenge CSP (`script-src 'none'`): kein JavaScript, keine Inline-Styles.
- Fußzeile (Links) auf allen Seiten gleich halten.
- Die App verlinkt diese Seiten (`app/src/ui/notices.ts`) – Dateinamen nicht umbenennen.
- DNS bei Namecheap (SPF, DMARC, CAA gesetzt, DNSSEC aus). support@zugzy.app leitet weiter, kann nicht senden.
- Veröffentlichen: Commit, dann Push über GitHub Desktop.
