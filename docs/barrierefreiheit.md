# Barrierefreiheit – Stand und Ausnahme nach BFSG

Stand 12.12.2026. Keine Rechtsberatung. Rechts-Todo Punkt 13 (Weg A).

## Ausnahme

Das Barrierefreiheitsstärkungsgesetz (BFSG, seit 28.06.2025) gilt für bestimmte Produkte und Dienstleistungen,
darunter „Dienstleistungen im elektronischen Geschäftsverkehr“ (z. B. Apps, in denen man etwas kauft).
**Kleinstunternehmen, die Dienstleistungen erbringen, sind ausgenommen** (§ 3 Abs. 3 BFSG).
Kleinstunternehmen = weniger als 10 Beschäftigte **und** Jahresumsatz oder Jahresbilanzsumme höchstens 2 Mio. €.

**Zugzy:** Einzelperson (Tobias), keine Beschäftigten, Umsatz deutlich unter 2 Mio. € →
Zugzy fällt als Kleinstunternehmen unter die Ausnahme. Eine Barrierefreiheitserklärung ist daher nicht vorgeschrieben.

Neu prüfen, sobald eine der Grenzen näher rückt (Mitarbeiter, Umsatz) oder Zugzy Teil einer größeren Firma wird.

## Was trotzdem umgesetzt ist (freiwillig, nach WCAG 2.1 AA)

| Bereich | Stand |
|---|---|
| Farbkontrast | Alle Texte mind. 4,5:1, im hellen und dunklen Modus (eigene Schriftfarben für Grün, Rot, Blau, Messing) |
| Automatische Prüfung | axe-Prüfung (WCAG 2.1 A/AA) in den Browser-Tests: alle Hauptseiten und das Training, hell und dunkel, Chromium und iPhone-WebKit (`app/e2e/a11y.spec.ts`) |
| Tastatur | Züge per Tastatur über das Feld „Zug eingeben“ unter dem Brett (deutsche und englische Notation, Koordinaten) |
| Bildschirmleser | Brett beschriftet („Schachbrett, Weiß am Zug“), Symbole und Kennzahlen beschriftet, Kacheln mit sichtbarem Text als Namen (WCAG 2.5.3) |
| Bewegung | Einstellung für die Zuggeschwindigkeit |

## Offen

- Einmal die ganze App mit **VoiceOver auf dem iPhone** durchspielen (Tobias, ca. 20 Minuten): Einstieg, Training, Analyse, Einstellungen.
- Die Stellung auf dem Brett wird noch nicht als Text vorgelesen (z. B. Figurenliste). Wäre ein eigener Ausbau.
