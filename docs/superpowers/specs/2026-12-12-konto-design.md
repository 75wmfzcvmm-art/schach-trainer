# Konto per E-Mail – Design (12.12.2026)

## Ziel
Für den App Store: Man meldet sich mit seiner E-Mail an, wählt einen Namen und hat ein Konto. Das Konto trägt die Rangliste und sichert den Lernstand. Die App bleibt ohne Konto voll nutzbar.

## Festgelegt
- **Anmeldung:** E-Mail eingeben, dann den 6-stelligen Code aus der Mail eintippen (Supabase Auth, Einmal-Code). Kein Passwort.
- **Alter:** Vor der E-Mail ein Häkchen „Ich bin mindestens 16 Jahre alt“ (seit 12.12.2026; vorher 13, Rechts-Todo 6). Ohne Häkchen gibt es kein Konto, die App läuft normal weiter (Variante A).
- **Name:** selbst gewählt, mit Prüfung wie bisher (`lb_valid_name`, eindeutig). Wer schon in der Rangliste steht, übernimmt seinen Eintrag beim ersten Anmelden in das Konto.
- **Melden:** An jedem fremden Namen in der Rangliste gibt es „Melden“. Ab 3 Meldungen verschiedener Konten wird der Name automatisch ausgeblendet. Tobias kann im Dashboard sperren oder freigeben (`hidden`).
- **Konto löschen:** Knopf in den Einstellungen mit Sicherheitsfrage. Löscht sofort Konto, Ranglisten-Eintrag, Tage, Meldungen des Kontos und gesicherten Lernstand.
- **Sicherung:** Der Lernstand (bisheriges Backup-JSON, Version 2) liegt je Konto in `user_progress`. Hochladen nach jeder Trainingssitzung und bei Änderungen der Einstellungen, verzögert. Beim Anmelden auf einem Gerät mit eigenem Lernstand fragt die App, welcher Stand gelten soll.
- **Abmelden:** Lokaler Lernstand bleibt erhalten, nur die Sitzung wird entfernt.

## Aufbau
- **Bisherige Rangliste bleibt:** `lb_players` bekommt `user_id` (eindeutig, Löschung kaskadiert) und `hidden`. Die bestehenden `lb_*`-Funktionen mit ID und Geheimkennung bleiben unverändert in Gebrauch. Das Konto liefert dem Gerät nur eine frische Geheimkennung (`acct_me` erzeugt eine neue und speichert ihren Hash).
- **Neue Funktionen** (security definer, nur für `authenticated`):
  - `acct_me()` → `{id, name, secret}` oder null
  - `acct_register(p_name)` → `{id, secret}`
  - `acct_claim(p_id, p_secret)` → verknüpft einen bisherigen anonymen Eintrag mit dem Konto
  - `acct_report(p_player, p_reason)`
  - `acct_delete()` → löscht `auth.users`-Zeile, der Rest kaskadiert
- **`lb_top`** liefert zusätzlich die Spieler-`id` (zum Melden) und blendet `hidden` aus.
- **Tabelle `user_progress`:** `user_id`, `data` (jsonb, höchstens 2 MB), `updated_at`. RLS: jeder nur die eigene Zeile.
- **App:** Supabase Auth über REST mit dem vorhandenen fetcher, keine neue Bibliothek. Die Sitzung (Zugangs- und Erneuerungs-Token) liegt in IndexedDB-Meta und wird vor Ablauf erneuert.

## Was Tobias im Supabase-Dashboard tun muss
- Eigenen E-Mail-Versand (SMTP) einrichten, etwa Resend oder Brevo (beide kostenlos für kleine Mengen). Supabases eingebauter Versand schickt nur an Team-Adressen und nur wenige Mails pro Stunde.
- In der E-Mail-Vorlage „Magic Link“ den Code `{{ .Token }}` statt des Links anzeigen.
- Den Vertrag zur Auftragsverarbeitung (DPA) abschließen und die Region prüfen (EU).
- Die SQL-Datei `supabase/account.sql` im SQL-Editor ausführen.

## Nicht jetzt
„Mit Apple anmelden“ (erst nötig, wenn ein fremder Login wie Google dazukommt), Freunde, Bild, Passwort.
