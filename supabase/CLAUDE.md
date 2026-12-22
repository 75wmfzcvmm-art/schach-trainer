# Bereich: Server (Supabase)
Stand: 2026-12-21. Anleitung: `docs/supabase-einrichten.md`.

| Datei | Inhalt |
|---|---|
| `leaderboard.sql` | Rangliste: Tabellen, `lb_*`-Funktionen |
| `account.sql` | E-Mail-Konto, `acct_*` (in der App ausgeschaltet) |
| `sicherheit.sql` | Danach ausführen: Alter ab 16, Begrenzung der Anmeldungen, Sichtbarkeit, Blitze-Liste (`total_blitze`, `lb_report_blitze`, `lb_top(…, p_sort)`). Läuft auch ohne `account.sql` |
| `liga.sql` | Danach ausführen: Wochenliga (`league_report_points`, `league_standings`, `league_status`; Wochenwechsel intern in `league_rollover`, läuft beim ersten Aufruf der neuen Woche). Daten nach 4 Wochen gelöscht. `league_standings` liefert seit 21.12. auch `id` (Profil) |
| `profil.sql` | Danach ausführen: Spielerprofile, Tabelle `lb_profiles` (Tage trainiert, längste Tage-Serie, gemeisterte Karten/Fallen, Errungenschafts-IDs). `lb_report_profile` (mit Geheimkennung, Fehler `profile_out_of_range`), `lb_profile(p_player, p_id, p_secret)` liest ohne eigenen Namen, Sichtbarkeit wie `lb_top`, unsichtbar → `null` |

## Regeln
- Funktionen `security definer` mit `search_path`; RLS an; Tabellen für `anon`/`authenticated` gesperrt.
- Signatur geändert → alte Funktion mit `drop function` entfernen (sonst bleibt die Überladung offen), Rechte neu vergeben.
- IP nur aus `cf-connecting-ip`; eigene Zeile nur mit Geheimkennung.
- Fehlercodes (`raise exception '…'`) sind die Schlüssel in `app/src/core/leaderboard.ts` (`MESSAGES`).
- Test: `node scripts/test_leaderboard_sql.mjs <node_modules mit @electric-sql/pglite>` prüft `leaderboard.sql` + `sicherheit.sql` + `liga.sql` + `profil.sql` (nicht `account.sql`). PGlite ist kein Projekt-Paket: vorher in einen Temp-Ordner installieren.
- Ausführen im Supabase-SQL-Editor macht Tobias selbst. Keine URL oder Keys in Dateien schreiben.
