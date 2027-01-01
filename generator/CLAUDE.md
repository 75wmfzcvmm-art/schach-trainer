# Bereich: Kartenrechner und Inhalte
Stand: 2026-12-30. Python. Erzeugt `app/public/packs/` (Format v3), `motifs/`, `notes/`, `openings.json`.

```bash
source .venv/bin/activate
python -m pytest -q                                   # tests/gen
python -m generator generate --entry italian-game-white
python -m generator check app/public/packs/italian-game-white.json
python -m generator explain --entry italian-game-white   # nur Erklärtexte erneuern (oder --all, ohne Lichess)
```
Weitere Befehle: `motifs`, `notes`, `openings`, `list`, `measure-similar` (`cli.py`).

| Aufgabe | Dateien |
|---|---|
| Kartentypen | `lines.py`, `keymoves.py`, `traps.py`, `motifs.py`, `ownmoves.py`, `similar.py`, `alts.py` (auch gute Züge) |
| Texte | `why.py` (Karten-Erklärungen), `explain.py` (Motive, Notation), `notes.py` (Gründe je Zug), Handtexte `data/explain/<slug>.json` |
| Datenquellen | `explorer.py` (Lichess, mit Cache), `engine.py` (Stockfish, mit Cache), `openings.py`, `data/openings/` |
| Prüfung und Ausgabe | `invariants.py`, `unique.py` (keine Widersprüche), `packs.py`, `model.py`, `schema/pack.schema.json`, `catalog.json` |
| Schwellenwerte | `config.py` |

- Normaler Weg: GitHub Actions „Karten erzeugen“ (`.github/workflows/generate.yml`). Lokal: `bin/stockfish`, Token in `.env` (nie einchecken).
- Erklärungen: höchstens 300 Zeichen; `explain` ändert nur Texte und nennt die IDs ohne klaren Grund. Für diese einen Handtext schreiben. Design: `docs/superpowers/specs/2026-12-12-karten-erklaerungen-design.md`.
- Teile je Karte: `explainParts` {why, threat, caution, gain} und `mixup` („Nicht verwechseln“); `explain` = Teile ohne Vergleich. `why` ein Satz unter 120 Zeichen (Gambis Blase). Handtexte dürfen `parts`/`mixup` statt `text` haben; seit 2026-12-18 sind alle 16 Pakete komplett von Hand (schachlich geprüft), dort ändert `explain` nur noch neue Karten. Rochade in Texten als „0-0“.
- `caution` heißt in der App „Und sonst?“ (seit 2027-01-01) und kommt gleich nach `why`: ein schlechterer Zug, den man spielen könnte, mit Folge. Zuerst der andere Zug mit Nummer; nur mit Engine-Beleg (mindestens etwa 0,4 Bauern schlechter). Gute Züge gehören nicht hinein (die zeigt „Auch gut“). „Hat das bessere Spiel“ nur, wenn es stimmt, sonst „dein Vorteil ist weg“.
- Merksatz je Karte: `tip` (höchstens 90 Zeichen, Trainerregel zur Stellung) im Handtext neben `parts`; Gambi sagt ihn nach dem Lösen. `why` nennt den Zug (für den Pfeil). Fertig für alle 16 Eröffnungen, 2026-12-22; Design `docs/superpowers/specs/2026-12-22-grossmeister-erklaerungen-design.md`.
- Mittelspiel-Pläne: `mittelspiel` in `notes/<slug>.variants.json` ({id, titel, merksatz, text, zuege ab Grundstellung, pfeile, ringe, varianten}); 2–4 je Variante, merksatz + text ≤ 150 Zeichen. Jede Beispielstellung mit Stockfish prüfen (erster Pfeil gut, Stellung nicht schlechter). `tests/gen/test_mittelspiel.py` prüft Legalität und Länge; `app/test/public-packs.test.ts` verlangt in jedem ausgebauten Pack einen Merksatz je Karte und mindestens 2 Pläne. Alle 16 Eröffnungen haben Pläne.
- Auch gute Züge (zweit- und drittbester): `python -m generator alts --all` schreibt `app/public/notes/<slug>.alts.json` (`alts.py`, Schwellen `ALT_*`, Handtexte je Stellung und Zug in `data/alts.json`). Nur Züge aus `playable`, die in zwei Messungen höchstens 0,5 Bauern schlechter sind. Nach neuen Karten erneut laufen lassen; `tests/gen/test_alts.py` und `app/test/alts.test.tsx` prüfen.
- Steckbriefe der Varianten: `app/public/notes/<slug>.variants.json` (alle 16, schachlich geprüft 2026-12-20; Format in `app/src/ui/variants.ts`). Nach Änderungen an `notes/<slug>.json` die Prüfsumme `notes` in `packs/index.json` nachziehen.
- Eine Stellung, eine Lösung (`unique.py`, seit 2026-12-30): In einem Paket verlangt jede Stellung überall denselben eigenen Zug. Es gilt `data/repertoire.json` (Stellung → Zug; dort steht, wo die Karte klar besser ist als die Linie), sonst der Zug der Linien, sonst Grundkarte vor ähnlicher Karte. `generate` und `explain` lösen Widersprüche auf (Karte weg oder kürzer), `check` und die Tests lehnen sie ab. Danach Texte prüfen, die einen alten Zug nennen (`mixup`, `gain`, `notes`, Mittelspiel-Pläne: der erste Pfeil darf dem Paket nicht widersprechen). Auch die Zweitzüge (`playable`, „auch gut“) sind je Stellung überall gleich, auch in Linien; nachgemessen zu schwache stehen in `data/nicht-auch-gut.json`. Danach `alts` neu laufen lassen, höchstens 3 gleichzeitig (jede Engine nimmt fast alle Kerne).
- Stufen (`levels.py`, `LEVELS` in `config.py`): `explain` ergänzt kurze Linien und `level`. Neue Eröffnung: in `LEVELS` eintragen (eigene Züge der kurzen Linien, Schritt zu Stufe 2; Ziel: höchstens 25 Karten in Stufe 1), `explain` laufen lassen, Handtexte für die kurzen Linien schreiben, danach `alts`.
- `ids.py` muss zu `app/src/core/ids.ts` passen.
- Gambis Stimme aufnehmen: `scripts/record_voice.py` (ElevenLabs, Stimme `nzFihrBIvB34imQBuxub`, Lizenz offen). Ohne Option Sprüche und Führungen → `app/public/voice/`, `--accent all` starke Akzente → `voice/<akzent>/`, `--texts` Merksatz, Erklärteile, „Nicht verwechseln“ und `app/src/data/spoken-lines.json` → `voice/t/<FNV-1a des Textes>.mp3` (Züge in Sprechform). `--count` zählt ohne Kosten; nur Neues oder Geändertes wird aufgenommen (`scripts/voice-manifest.json`). Nach neuen Karten-Texten `--texts` erneut laufen lassen. Regeln der Sprechform und offene Nachaufnahmen: `docs/stimme-jofra.md`.
- Zahlen in Store-Texten nach neuen Paketen nachzählen (`docs/app-store-angaben.md`).
