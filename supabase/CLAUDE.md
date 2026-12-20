# Bereich: Server (Supabase)
Stand: 2026-12-20. Anleitung: `docs/supabase-einrichten.md`.

| Datei | Inhalt |
|---|---|
| `leaderboard.sql` | Rangliste: Tabellen, `lb_*`-Funktionen |
| `account.sql` | E-Mail-Konto, `acct_*` (in der App ausgeschaltet) |
| `sicherheit.sql` | Danach ausführen: Alter ab 16, Begrenzung der Anmeldungen, Sichtbarkeit, Blitze-Liste (`total_blitze`, `lb_report_blitze`, `lb_top(…, p_sort)`). Läuft auch ohne `account.sql` |

## Regeln
- Funktionen `security definer` mit `search_path`; RLS an; Tabellen für `anon`/`authenticated` gesperrt.
- Signatur geändert → alte Funktion mit `drop function` entfernen (sonst bleibt die Überladung offen), Rechte neu vergeben.
- IP nur aus `cf-connecting-ip`; eigene Zeile nur mit Geheimkennung.
- Fehlercodes (`raise exception '…'`) sind die Schlüssel in `app/src/core/leaderboard.ts` (`MESSAGES`).
- Test: `node scripts/test_leaderboard_sql.mjs <node_modules mit @electric-sql/pglite>` prüft `leaderboard.sql` + `sicherheit.sql` (nicht `account.sql`). PGlite ist kein Projekt-Paket: vorher in einen Temp-Ordner installieren.
- Ausführen im Supabase-SQL-Editor macht Tobias selbst. Keine URL oder Keys in Dateien schreiben.
