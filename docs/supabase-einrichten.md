# Rangliste einrichten (Supabase) – einmalig, ca. 10 Minuten

Die Rangliste braucht einen kleinen Online-Speicher. Supabase ist dafür kostenlos. Gespeichert werden nur
**Benutzername, Trainingstage und eine geheime Gerätekennung** (als Prüfsumme).
Das Konto (E-Mail, Google, Apple) kommt danach: [anmeldung-einrichten.md](anmeldung-einrichten.md).

## 1. Konto und Projekt anlegen

1. Auf <https://supabase.com> mit „Start your project“ ein Konto anlegen (z. B. über GitHub).
2. „New project“: Name z. B. `schach-trainer`, Region **Frankfurt (eu-central-1)**, ein Datenbank-Passwort
   vergeben (selbst aufbewahren, wird für die App nicht gebraucht). Free-Plan genügt.
3. Warten, bis das Projekt bereit ist (1–2 Minuten).

## 2. Datenbank vorbereiten

1. Links **SQL Editor** → „New query“.
2. Den ganzen Inhalt der Datei `supabase/leaderboard.sql` aus diesem Projekt hineinkopieren.
3. **Run** drücken. Es soll „Success. No rows returned“ erscheinen.

## 3. Die zwei Werte für die App

Links **Project Settings → Data API** (bzw. „API“):

- **Project URL**, z. B. `https://abcdefgh.supabase.co`
- **anon public** Schlüssel (bzw. „Publishable key“) – dieser Schlüssel ist für Apps gedacht und darf öffentlich sein.
  **Nicht** den „service_role“- oder „secret“-Schlüssel nehmen!

Bitte die Werte **nicht** in den Chat schreiben, sondern direkt eintragen:

## 4. In GitHub eintragen

Auf github.com im Projekt **schach-trainer → Settings → Secrets and variables → Actions → New repository secret**:

| Name | Wert |
|---|---|
| `VITE_SUPABASE_URL` | die Project URL |
| `VITE_SUPABASE_ANON_KEY` | der anon/publishable Schlüssel |

Danach einmal Claude Bescheid geben – beim nächsten Hochladen ist die Rangliste in der App.

## 4b. Sicherheit und Mindestalter (seit 12.12.2026)

Nach `leaderboard.sql` im SQL-Editor immer auch `supabase/sicherheit.sql` ausführen. Die Datei läuft auch allein auf dem heutigen Stand; mehrfach ausführen schadet nicht.
Das bewirkt:

- **Rangliste erst ab 16:** Ein Name wird nur mit dem Häkchen „Ich bin mindestens 16 Jahre alt“ angelegt.
  Wer schon vorher drin war, ist für andere unsichtbar, bis er in der App sein Alter bestätigt oder seinen Namen löscht.
- **Begrenzung:** höchstens 5 neue Namen pro Stunde und Internet-Anschluss, 200 pro Stunde insgesamt.
  Gespeichert wird nur ein Prüfwert aus Anschluss und geheimem Zufallswert (Tabelle `lb_signups`), nach einem Tag gelöscht.

Reihenfolge: erst das SQL ausführen, dann gleich die neue App-Version hochladen. Die alte App-Version kann danach keine
neuen Namen mehr anlegen (sie fragt nicht nach dem Alter).

## 4c. Liga, Profile und Melden (seit 25.12.2026)

Danach in dieser Reihenfolge ausführen: `liga.sql`, `profil.sql`, `melden.sql`. Mehrfach ausführen schadet nicht.
Läuft `leaderboard.sql` noch einmal, danach auch alle anderen. `account.sql` kommt immer zuletzt.

Gemeldete Namen ansehen und entscheiden (SQL Editor):

```sql
select * from public.lb_open_reports;
```

Dann den fertigen Befehl aus der Spalte `sperren` oder `unbegruendet` kopieren und ausführen.

Kam die Meldung per E-Mail, kennst du nur den Namen:

```sql
select public.lb_moderate('DerName', true);   -- ausblenden und sperren
select public.lb_moderate('DerName', false);  -- wieder freigeben
```

## 5. Zugangsdaten auf dem Mac

Nur für die iPhone-App, in `app/.env.ios.local`: [Anleitung](app-store-hochladen.md).
Kein `app/.env.local` anlegen: Dann würden auch die Tests in die echte Rangliste schreiben.

## Gut zu wissen

- Die App darf über den öffentlichen Schlüssel nur: Rangliste lesen, Namen anmelden/ändern/löschen und
  „heute trainiert“ melden. Direkter Zugriff auf die Tabellen ist gesperrt.
- Die Serie zählt der Server; gemeldet werden kann nur gestern, heute oder morgen (Zeitzonen).
- Einen Eintrag löschen: in der App unter Einstellungen → Rangliste → „Aus der Rangliste löschen“,
  oder in Supabase unter **Table Editor → lb_players**.
- Der Free-Plan pausiert Projekte nach 7 Tagen ganz ohne Nutzung; dann im Supabase-Dashboard „Restore“ drücken.
