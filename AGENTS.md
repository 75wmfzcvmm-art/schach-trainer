# AGENTS.md

Dieses Repository wird von mehreren Agents gemeinsam bearbeitet (Claude, Claudes Subagents, Codex, später ein lokaler Agent).

**Vor jeder Arbeit `KONTEXT.md` lesen** – dort stehen Ziel, feste Regeln, offene Aufgaben und die Rolle jedes Agents.

Kurzfassung für Codex:
- Hauptrolle: unabhängiger Reviewer. Funde als `docs/reviews/JJJJ-MM-TT-<thema>.md`, beim Review keinen Code ändern.
- Sonst nur Aufgaben, die in `KONTEXT.md` §4 für „Codex“ markiert sind; vorher als `[~] (Codex)` eintragen.
- Eigener Branch `codex/<thema>`, nie direkt auf `main`.
- Paketformat, Schema, Generator-Schwellen und Workflows nicht ohne Plan ändern; keine Geheimnisse ins Repo.
- Vor „fertig“ die Prüfbefehle aus `KONTEXT.md` §3 ausführen.
