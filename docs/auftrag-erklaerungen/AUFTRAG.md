# Auftrag: Erklärungen in Zugzy auf hohes Niveau bringen
Stand: 2027-01-01. Für einen externen Mitarbeiter mit KI. Regeln zur Mitarbeit: `CONTRIBUTING.md`.

## Ziel
Zu jeder Karte in wenigen Worten: **Warum dieser Zug – und warum nicht der naheliegende andere?** Richtig, konkret, für Anfänger verständlich.

## Stand
- 30 Eröffnungen, 2.464 Karten (02.01.2027). Bei 1.327 fehlt „Und sonst?“ (`caution`); nicht jede braucht eines.
- Erledigt: 17 sachlich falsche Karten korrigiert; 36 neue „Und sonst?“ für Italienisch mit Weiß.
- Nicht geprüft: Merksätze (`tip`), Begründungen bei „Auch gut“, viele „Nicht verwechseln“-Sätze, Mittelspiel-Pläne, Texte in `app/public/notes`.
- Kein starker Schachspieler hat die Texte gegengelesen.
- `befunde/` ist eine Prüfung **vor** den Korrekturen. Dort vorgeschlagene Texte (`neu`) sind ungeprüft und teils ungenau: nie ungeprüft übernehmen.

## Reihenfolge
1. Italienisch mit Weiß (`italian-game-white`) vollständig. Pull Request öffnen und **auf das OK warten**.
2. Danach je Eröffnung ein Pull Request: italian-game-black, scotch-game-white, caro-kann-advance-white, alapin, queens-gambit-white, slav, vienna, dann der Rest.

## Maßstab je Karte
- `why` (unter 120 Zeichen): die Idee, nicht nur „entwickelt den Springer“. Nennt den Zug mit Nummer (daraus entstehen die Pfeile). Keine Schachtelsätze.
- `caution` („Und sonst?“): ein naheliegender schlechterer Zug mit konkreter Folge, z. B. „7.Sxe5? Nach 7…Sxc4 …“. Der andere Zug steht zuerst. Nur, wenn er mindestens etwa 0,4 Bauern schlechter ist.
- Gleich gute Züge nie als schlecht darstellen. „Auch gut“ nur für Züge aus `playable`. Gleich gute Züge, die dort fehlen, in `docs/auftrag-erklaerungen/gleich-gut.md` sammeln.
- `gain`, `threat`: nur, was in der Stellung wirklich folgt.
- `tip` (höchstens 90 Zeichen): eine Regel, die auch in der nächsten Partie hilft.
- Alle Teile zusammen höchstens 300 Zeichen. Du-Form, kurze Sätze, Rochade als „0-0“.
- „Steht besser“ erst ab etwa 0,8 Bauern, sonst „dein Vorteil ist weg“. Nichts erfinden: Lieber kein Satz als ein unsicherer.

## Beleg
Jede schachliche Aussage mit Stockfish (Tiefe mindestens 20) prüfen. Im Pull Request je geänderter Karte: ID, alter Text, neuer Text, Bewertung Kartenzug / anderer Zug, Hauptvariante.

## Technik
```bash
python3 -m venv .venv && source .venv/bin/activate   # Python ab 3.12
pip install -r requirements.txt
export STOCKFISH_PATH=/pfad/zu/stockfish             # Stockfish selbst installieren (hier: Version 19)
python -m generator explain --entry italian-game-white
python -m generator check app/public/packs/italian-game-white.json
python -m pytest -q
cd app && npm install && npm test && npm run build && npx playwright install && npm run e2e
```
- Texte stehen in `data/explain/<slug>.json`: `{ "<Karten-ID>": { "move", "parts": {why, threat, caution, gain}, "mixup", "tip" } }`. Ein Eintrag wirkt nur, wenn `move` zum ersten Zug der Karte passt.
- `explain` schreibt die Pakete und die Prüfsummen. Danach im Diff prüfen: An den Karten dürfen sich nur `explain`, `explainParts`, `mixup`, `tip` ändern.
- Nicht ausführen: `generate` (braucht Lichess-Zugang und baut Karten neu).

## Nicht anfassen
Karten-IDs und Lösungen, die App-Oberfläche, `app/ios/`, `supabase/`, Website, Stimmaufnahmen.
