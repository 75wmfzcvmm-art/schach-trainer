# Bereich: Kartenrechner und Inhalte
Stand: 2026-12-12. Python. Erzeugt `app/public/packs/` (Format v3), `motifs/`, `notes/`, `openings.json`.

```bash
source .venv/bin/activate
python -m pytest -q                                   # tests/gen
python -m generator generate --entry italian-game-white
python -m generator check app/public/packs/italian-game-white.json
```
Weitere Befehle: `motifs`, `notes`, `openings`, `list`, `measure-similar` (`cli.py`).

| Aufgabe | Dateien |
|---|---|
| Kartentypen | `lines.py`, `keymoves.py`, `traps.py`, `motifs.py`, `ownmoves.py`, `similar.py` |
| Texte | `explain.py`, `notes.py` |
| Datenquellen | `explorer.py` (Lichess, mit Cache), `engine.py` (Stockfish, mit Cache), `openings.py`, `data/openings/` |
| Prüfung und Ausgabe | `invariants.py`, `packs.py`, `model.py`, `schema/pack.schema.json`, `catalog.json` |
| Schwellenwerte | `config.py` |

- Normaler Weg: GitHub Actions „Karten erzeugen“ (`.github/workflows/generate.yml`). Lokal: `bin/stockfish`, Token in `.env` (nie einchecken).
- `ids.py` muss zu `app/src/core/ids.ts` passen.
- Gambis Sprüche aufnehmen: `scripts/record_voice.py` → `app/public/voice/` (ElevenLabs, Lizenz offen).
- Zahlen in Store-Texten nach neuen Paketen nachzählen (`docs/app-store-angaben.md`).
