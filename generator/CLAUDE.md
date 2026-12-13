# Bereich: Kartenrechner und Inhalte
Stand: 2026-12-13. Python. Erzeugt `app/public/packs/` (Format v3), `motifs/`, `notes/`, `openings.json`.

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
| Kartentypen | `lines.py`, `keymoves.py`, `traps.py`, `motifs.py`, `ownmoves.py`, `similar.py` |
| Texte | `why.py` (Karten-Erklärungen), `explain.py` (Motive, Notation), `notes.py` (Gründe je Zug), Handtexte `data/explain/<slug>.json` |
| Datenquellen | `explorer.py` (Lichess, mit Cache), `engine.py` (Stockfish, mit Cache), `openings.py`, `data/openings/` |
| Prüfung und Ausgabe | `invariants.py`, `packs.py`, `model.py`, `schema/pack.schema.json`, `catalog.json` |
| Schwellenwerte | `config.py` |

- Normaler Weg: GitHub Actions „Karten erzeugen“ (`.github/workflows/generate.yml`). Lokal: `bin/stockfish`, Token in `.env` (nie einchecken).
- Erklärungen: höchstens 300 Zeichen; `explain` ändert nur Texte und nennt die IDs ohne klaren Grund. Für diese einen Handtext schreiben. Design: `docs/superpowers/specs/2026-12-12-karten-erklaerungen-design.md`.
- `ids.py` muss zu `app/src/core/ids.ts` passen.
- Gambis Sprüche aufnehmen: `scripts/record_voice.py` → `app/public/voice/` (ElevenLabs, Lizenz offen).
- Zahlen in Store-Texten nach neuen Paketen nachzählen (`docs/app-store-angaben.md`).
