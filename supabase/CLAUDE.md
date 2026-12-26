# Bereich: Server (Supabase)
Stand: 2026-12-26. Anleitung: `docs/supabase-einrichten.md` (Rangliste), `docs/anmeldung-einrichten.md` (Konto).

| Datei | Inhalt |
|---|---|
| `leaderboard.sql` | Rangliste: Tabellen, `lb_*`-Funktionen |
| `sicherheit.sql` | Danach ausführen: Alter ab 16, Begrenzung der Anmeldungen, Sichtbarkeit, Blitze-Liste (`total_blitze`, `lb_report_blitze`, `lb_top(…, p_sort)`). `lb_rate_check` zählt erst ohne, dann mit Sperre: parallele Aufrufe kommen nicht durch, Abgewiesene halten niemanden auf |
| `liga.sql` | Danach ausführen: Wochenliga (`league_report_points`, `league_standings`, `league_status`; Wochenwechsel intern in `league_rollover`, läuft beim ersten Aufruf der neuen Woche). Daten nach 4 Wochen gelöscht. `league_standings` liefert seit 21.12. auch `id` (Profil) |
| `profil.sql` | Danach ausführen: Spielerprofile, Tabelle `lb_profiles` (Tage trainiert, längste Tage-Serie, gemeisterte Karten/Fallen, Errungenschafts-IDs). `lb_report_profile` (mit Geheimkennung, Fehler `profile_out_of_range`), `lb_profile(p_player, p_id, p_secret)` liest ohne eigenen Namen, Sichtbarkeit wie `lb_top`, unsichtbar → `null` |
| `melden.sql` | Danach ausführen, **nach jedem neuen Lauf von `leaderboard.sql` noch einmal**: Namen melden (`lb_report_name`, `lb_name_reports`, 180 Tage, 20 am Tag), gesperrte Namen (`lb_blocked_names`, auch leicht verändert), strengeres `lb_valid_name`. Meldungen überstehen Umbenennen und Löschen des Gemeldeten. Für Tobias im SQL-Editor: Sicht `lb_open_reports` mit fertigen Befehlen für `lb_moderate(name, sperren, spieler)` |
| `account.sql` | **Immer zuletzt.** Konto (E-Mail-Code, Google, Apple): `acct_uid` prüft jede Anfrage gegen `auth.sessions` und lehnt Passwort- und anonyme Sitzungen ab; `acct_start` (Alter), `acct_load`/`acct_save` (2 MB, alle 2 s, Fassung `rev`), `acct_register`/`acct_claim`/`acct_me` (Ranglisten-Eintrag), `acct_logout_all` (überall abmelden: Sitzungen und Geheimkennung in einem Schritt), `acct_delete`, `acct_token_hook`. Gibt eine Funktion eine Geheimkennung aus: `acct_lock` statt `acct_uid` |
| `functions/apple-widerruf/` | Edge Function: beendet beim Löschen die Verbindung bei Apple. Braucht drei Secrets |

## Regeln
- Funktionen `security definer` mit `search_path`; RLS an; Tabellen für `anon`/`authenticated` gesperrt.
- Signatur geändert → alte Funktion mit `drop function` entfernen (sonst bleibt die Überladung offen), Rechte neu vergeben.
- IP nur aus `cf-connecting-ip`; eigene Zeile nur mit Geheimkennung.
- Fehlercodes (`raise exception '…'`) sind die Schlüssel in `app/src/core/leaderboard.ts` (`MESSAGES`).
- Test: `node scripts/test_leaderboard_sql.mjs <node_modules mit @electric-sql/pglite>` prüft `leaderboard.sql` + `sicherheit.sql` + `liga.sql` + `profil.sql` + `melden.sql` + `account.sql`. Neue Tabellen und Funktionen sind dort wie bei Supabase erst einmal für alle offen. PGlite ist kein Projekt-Paket: vorher in einen Temp-Ordner installieren.
- Konto-Test: `app/e2e-konto/` (Testserver mit echtem SQL, nachgebaute Anmeldung, 70 Angriffe in `angriff.mjs`). In `app/`: erst bauen mit `VITE_SUPABASE_URL=http://localhost:54329 VITE_SUPABASE_ANON_KEY=test VITE_ACCOUNTS=email,google,apple npx vite build --outDir dist-konto`, dann `PGLITE=<node_modules mit PGlite> NODE24=/usr/local/bin/node npm run e2e:konto`. Edge Function: `node scripts/test_apple_widerruf.mjs`.
- Ausführen im Supabase-SQL-Editor macht Tobias selbst. Keine URL oder Keys in Dateien schreiben.
