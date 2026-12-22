# Erklärungen wie vom Großmeister (22.12.2026)

**Wunsch von Tobias:** Erklärungen sollen klingen wie von einem Großmeister, weniger Fließtext, dazu Tipps fürs Mittelspiel.
**Gewählt (Tobias 2026-12-22):** „Merksatz + Brett“. Mittelspiel-Pläne „beim Warum, dann auf Mittelspiel drücken“.

## Karten
- Neues optionales Kartenfeld `tip` (Merksatz, höchstens 90 Zeichen): eine Trainerregel zur Stellung, z. B. „Erst den König in Sicherheit, dann angreifen.“ Kein Paketformat-Sprung (v4 bleibt; ältere Apps übergehen das Feld).
- Handtext `data/explain/<slug>.json`: `tip` neben `parts`/`mixup`. `explain` bleibt `parts` zusammen (ohne `tip`).
- `why` neu im Ton eines Trainers: kurzer Satz mit dem Zug (für Pfeile), unter 120 Zeichen.
- Gambi sagt nach dem Lösen den Merksatz (sonst `why`); Pfeile und Ringe kommen weiter aus `why`.
- „Warum?“ startet sofort die Erklärung am großen Brett (Schritt für Schritt, eine Zeile je Schritt). Am letzten Schritt: „Fertig“, „Mittelspiel“ (wenn es Pläne gibt) und „Alles lesen“ (das bisherige Blatt). Ohne Pfeile öffnet „Warum?“ wie bisher das Blatt.
- Blatt „Warum dieser Zug?“: Merksatz oben, Knopf „Mittelspiel“, sonst wie bisher.

## Mittelspiel
- In `notes/<slug>.variants.json` oben ein Feld `mittelspiel`: Liste von Plänen
  `{id, titel, merksatz, text, zuege (UCI ab Grundstellung bis zur Beispielstellung), pfeile (UCI), ringe (Felder), varianten (IDs; leer = alle)}`.
- Zur Karte gehören die Pläne ihrer Variante (`variantOf`), sonst alle; höchstens 4.
- „Mittelspiel“ läuft wie die Erklärung am großen Brett: je Plan ein Schritt mit Beispielstellung, grünen Pfeilen, Ringen; Gambi sagt „Titel: Merksatz Text“.
- Prüfung: pytest spielt jede `zuege`-Folge legal nach, alle Pfeile sind dort legale Züge der Seite am Zug oder der eigenen Seite; Stockfish bewertet die Beispielstellung (keine verlorene Stellung für die eigene Seite).

## Umfang
Erst Italienisch (Weiß) komplett; die anderen 15 Eröffnungen später auf Tobias' Wunsch.

## Stand (22.12.2026)
- [x] Feld `tip` in Generator, Schema, App (`types.ts`, `pack.ts`), Tests
- [x] Italienisch (Weiß): 137 Merksätze, 31 `why`-Sätze neu im Trainerton, 7 Mittelspiel-Pläne (Stockfish Tiefe 20 geprüft)
- [x] Oberfläche: Merksatz in der Blase und oben im Blatt, „Warum?“ startet am Brett, „Mittelspiel“ und „Alles lesen“
- [ ] Die anderen 15 Eröffnungen (auf Tobias' Wunsch)
