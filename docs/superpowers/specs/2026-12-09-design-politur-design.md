# Design-Politur 1 – Entwurf

Stand 9.12.2026 · Grundlage: Bestandsaufnahme `docs/produkt/2026-12-09-bestandsaufnahme.md` (Schritt 3 „Design“) und Emil Kowalskis Skills (`emil-design-eng`, `mobile-native`, `find-animation-opportunities`, `choreograph`, `gestures`; installiert unter `~/.claude/skills/`).

## Warum

Die App soll sich anfühlen wie eine fertige iPhone-App, nicht wie eine Website. Viele kleine Dinge, die man nicht bewusst sieht, summieren sich: hängende Hover-Farben nach dem Tippen, Bewegung auf Bildschirmen, die man 50-mal am Tag sieht, Balken, die ruckeln, fehlende Feier im seltenen großen Moment.

## Abgleich: unsere Notizen ↔ Skill

| Notiz (Bestandsaufnahme) | Was der Skill dazu sagt | Entscheidung für diese Runde |
|---|---|---|
| Startseite „ausmisten“: Serie + Tagesziel in einer Zeile, ein großer Knopf, Rangliste auf eigenen Reiter, Sicherung nur als kleiner Hinweis | Gute Voreinstellungen schlagen Optionen; ein klarer Hauptknopf | **Umsetzen.** „Dein Weg“ (Pfad) bleibt offen, bis Tobias über Lernplan/Pfad entscheidet – die Liste „Aktiv trainiert“ bleibt bis dahin. |
| Tagesziel: „Feier beim Erreichen“ | Seltene, emotionale Momente sind der einzige Ort für Sprung, Stagger, längere Dauer („delight budget“) | **Umsetzen:** einmal pro Tag, kurz, nie blockierend. |
| Vibration bei Zug, Fehler, Erfolg | `navigator.vibrate` geht nur auf Android; Haptik als Bestätigung, nicht als Dauerrauschen | **Umsetzen** für Android, abschaltbar. iPhone erst mit nativer App (Capacitor). |
| Gambi-Design, Skins, Figurensätze | – (Gestaltungsfrage, keine Bewegungsregel) | **Später**, hängt an XP/Belohnungen (Schritt 2). |
| Zeitmodus verstecken | Weniger ist mehr | Steht schon nur in den Einstellungen – nichts zu tun. |

## Ergänzungen aus dem Skill (neu)

| Heute | Besser | Warum |
|---|---|---|
| `.btn:hover`, `move-dest:hover` ohne Abfrage | in `@media (hover: hover) and (pointer: fine)` | Auf dem iPhone bleibt Hover nach dem Tippen kleben |
| ein `theme-color` (`#0a1322`) | je eins für hell und dunkel | Statusleiste passt sonst im hellen Modus nicht |
| kein `-webkit-text-size-adjust`, kein `-webkit-touch-callout` | `100%` bzw. `none` auf Brett und Knöpfen | Kein Aufblähen im Querformat, kein Lupen-/Kopiermenü beim Halten einer Figur |
| `--ease: cubic-bezier(0.2,0.8,0.2,1)` als einzige Kurve | `--ease-out: cubic-bezier(0.23,1,0.32,1)`, `--ease-in-out: cubic-bezier(0.77,0,0.175,1)`, `--ease-drawer: cubic-bezier(0.32,0.72,0,1)` | Kräftigere Kurven fühlen sich schneller an; Bewegung auf dem Bildschirm braucht ease-in-out |
| Bildschirmwechsel: `screen-in` mit Verschieben 240 ms bei jedem Reiterwechsel | nur Einblenden, 150 ms | Wird zigmal am Tag gesehen → stark reduzieren |
| Sprechblase mit `--ease-bounce` bei jeder Karte | `--ease-out` ohne Überschwingen | Sprung nur für seltene Momente |
| `badge-pop` startet bei `scale(0.2)` | ab `scale(0.85)` + Deckkraft | „Nichts erscheint aus dem Nichts“ |
| Bewertungsbalken, Tagesziel-, Zeit- und Intro-Balken animieren `width`/`height` | `transform: scaleX/scaleY` mit `transform-origin` | Nur `transform`/`opacity` laufen ruckelfrei auf der Grafikkarte, auch wenn Stockfish rechnet |
| Weniger Bewegung = alle Dauern 0 | Bewegung weg, Einblenden (150 ms) bleibt | „Reduced motion heißt weniger und sanfter, nicht null“ |
| Unterseite (Sheet): nur Einfahren, kein Ausfahren, nicht wischbar | Ausfahren schneller als Einfahren (Ein 300 ms Drawer-Kurve, Aus 200 ms), nach unten wischen schließt (Finger 1:1, Schwung > 0,11 px/ms reicht), oben Gummiband | Fühlt sich an wie iOS; „Exit schneller als Enter“ |
| Gambi wippt und funkelt endlos | Wippen langsamer und nur alle paar Sekunden, Funkeln nur im Jubel-Zustand; pausiert, solange eine Figur gehalten wird | „Attention loops“ warten und wiederholen selten; lenken beim Rechnen nicht ab |
| Abschlussbildschirm: alles erscheint gleichzeitig | Choreografie: Pokal → Titel → Gambi → Werte (gestaffelt 40–80 ms) → Serie springt hoch | Seltener großer Moment; eine Bewegung statt vieler |
| Zeilen „Aktiv trainiert“, Partien-Liste: nur Farbwechsel beim Drücken | zusätzlich `scale(0.98)` | Jedes Drückbare bestätigt den Finger |

Nicht ändern (bewusst): der 3D-Druckknopf (`translateY(4px)`) ist Stil der App und gibt Rückmeldung; die Zuganimation von chessground bleibt; keine Bewegung auf Zügen selbst über das hinaus, was das Brett schon tut.

## Tagesziel-Feier

- Auslöser: die Karte, mit der `dailyProgress.solved` erstmals am Tag `goal` erreicht.
- Ablauf: Kurzer Einblender oben im Training „Tagesziel geschafft!“ mit Konfetti-Stoß (vorhandenes `Confetti`, kürzer), Gambi `cheer`, Vibration „Erfolg“. Dauer gesamt ≤ 1,6 s, das Brett bleibt bedienbar.
- Nur einmal pro Tag (Merker in Meta `dailyCelebrated: <Tag>`).
- Weniger Bewegung: nur Einblenden des Texts, kein Konfetti.

## Vibration

- Neues Modul `core/haptics.ts`: `haptic(kind: "move" | "error" | "success")` → `navigator.vibrate` mit `10`, `[30, 40, 30]`, `[15, 30, 15, 30, 40]`; ohne `navigator.vibrate` passiert nichts.
- Einstellung `vibration` (Standard an), Schalter in den Einstellungen unter „Klang“, nur sichtbar, wenn das Gerät vibrieren kann.

## Startseite neu

Von oben nach unten:
1. Kopf: Begrüßung + „Heute“ links; rechts Serie (Flamme) und Serienschutz.
2. **Eine Zeile Tagesziel** direkt unter dem Kopf (schmaler Balken + „7/10“).
3. **Hauptkarte** wie heute (Minuten groß, Knopf „Training starten“).
4. Sicherungs-Hinweis nur noch als kleine Zeile (ein Satz + Textknopf „Sichern“), wenn fällig.
5. „Aktiv trainiert“ wie heute.

Die Rangliste wandert auf einen eigenen Reiter „Rangliste“ (Symbol Pokal) zwischen „Analyse“ und „Einstellungen“; der Reiter erscheint nur, wenn die Rangliste eingerichtet ist (`VITE_SUPABASE_*`). Die Liste zeigt dort direkt die ganze Rangliste mit eigenem Platz.

## Tests

- Jede Änderung mit vitest-Test (u. a. Hover-Regeln nur in der Media-Query: `layout-css.test.ts`; `haptics.test.ts`; Feier genau einmal am Tag; Home ohne Rangliste; Reiter „Rangliste“ nur mit Zugangsdaten; Sheet schließt per Wischen).
- Playwright-Suite grün (Chromium + iPhone-WebKit).
- Screenshots 390×844 hell und dunkel: Heute, Training, Sitzung geschafft, Rangliste, Sheet.
