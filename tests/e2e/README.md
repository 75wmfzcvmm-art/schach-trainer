Browser-Ende-zu-Ende-Test (manuell): `cd app && npm run build && npx vite preview --port 4173`,
Karten-Datei nach `/tmp/e2e/e2e.cards.json` legen, dann `python tests/e2e/browser_run.py`.
Braucht Python-Playwright und Chrome. Nicht Teil von `pytest`.
