# Anmelden mit Google und Apple einschalten

Stand 26.12.2026. Die App ist fertig gebaut. Solange du Teil 4 nicht machst, zeigt sie keine Anmeldung.
Google geht sofort. Apple braucht das Entwicklerkonto (99 € im Jahr).

Schlüssel und Passwörter gibst nur du ein, direkt auf den Seiten. Nie in Dateien oder Chats.

## 1. Supabase (15 Minuten)

- [x] **SQL:** ist live (geprüft 26.12.2026).
- [ ] **Authentication → Sign In / Providers → Email:** **aus**. E-Mail-Anmeldung kommt später.
- [ ] Auf derselben Seite **aus**: „Allow anonymous sign-ins“ und „Allow manual linking“.
- [ ] **Authentication → URL Configuration:**
  - Site URL: `https://75wmfzcvmm-art.github.io/schach-trainer/`
  - Redirect URLs, genau diese zwei, ohne Sternchen: `https://75wmfzcvmm-art.github.io/schach-trainer/` und `app.zugzy://login`
- [ ] **Authentication → Audit Logs:** „Write audit logs to the database“ **aus**. Sonst bleiben Angaben gelöschter Konten in der Datenbank stehen.
- [ ] **Authentication → Hooks → „Customize Access Token“:** Typ Postgres, Schema `public`, Funktion `acct_token_hook`, einschalten. Das sperrt Anmeldungen mit Passwort. Zugzy hat keine Passwörter.

## 2. Google (15 Minuten)

- [ ] console.cloud.google.com → neues Projekt „Zugzy“ → **Google Auth Platform**.
- [ ] **Branding:** Name Zugzy, support@zugzy.app, Startseite `https://zugzy.app`, Datenschutz `https://zugzy.app/datenschutz.html`.
- [ ] **Audience:** „External“, dann **„Publish app“**. Sonst können sich nur Testpersonen anmelden.
- [ ] **Data Access:** nur `openid`, `email` und `profile`.
- [ ] **Clients → Create client → Web application.** Bei „Authorized redirect URIs“ die Callback-URL einfügen, die Supabase beim Google-Anbieter anzeigt.
- [ ] Client-ID und Secret in **Supabase → Providers → Google** eintragen, einschalten. „Skip nonce checks“ bleibt **aus**.

## 3. Apple (30 Minuten, nach Freischaltung des Entwicklerkontos)

Auf developer.apple.com → Certificates, Identifiers & Profiles:

- [ ] **App ID** `app.zugzy`: „Sign in with Apple“ anhaken.
- [ ] **Services ID** `app.zugzy.web` anlegen, „Sign in with Apple“ → Configure: Domain und Return URL so, wie Supabase sie beim Apple-Anbieter anzeigt.
- [ ] **Key** mit „Sign in with Apple“ anlegen. Die `.p8`-Datei gibt es nur einmal: im Passwort-Manager sichern.
- [ ] **Supabase → Providers → Apple:** Client IDs `app.zugzy.web,app.zugzy` (genau diese Reihenfolge). Das Secret erzeugst du mit dem Werkzeug in der [Supabase-Anleitung](https://supabase.com/docs/guides/auth/social-login/auth-apple).
- [ ] **Kalender:** alle 5 Monate das Secret erneuern. Nach 6 Monaten läuft es ab, dann geht Apple im Browser nicht mehr. Die iPhone-App ist davon nicht betroffen.
- [ ] **Edge Functions → Deploy a new function:** Name `apple-widerruf`, Inhalt aus `supabase/functions/apple-widerruf/index.ts`. Unter **Secrets** eintragen: `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` (Inhalt der `.p8`-Datei). Damit endet beim Löschen des Kontos auch die Verbindung bei Apple.

## 4. Einschalten

- [ ] Zuerst die **Website** hochladen (Datenschutz nennt dann schon das Konto).
- [ ] **GitHub → schach-trainer → Settings → Secrets and variables → Actions → Variables:** `VITE_ACCOUNTS` = `google`. Mit Apple: `google,apple`.
- [ ] Für die iPhone-App dieselbe Zeile in `app/.env.ios.local`: `VITE_ACCOUNTS=google,apple`. Google ohne Apple lehnt der App Store ab.
- [ ] **App** hochladen (GitHub Desktop → „Push origin“).

## 5. Selbst testen (10 Minuten)

- [ ] Mit Google anmelden, mit einem Konto, das nicht deins bei Supabase ist.
- [ ] Am zweiten Gerät mit demselben Google-Konto anmelden: gleicher Lernstand?
- [ ] „Auf allen Geräten abmelden“, dann das andere Gerät ansehen.
- [ ] „Konto löschen“. In Supabase unter Authentication → Users ist der Eintrag weg.
- [ ] Web-App vom **iPhone-Home-Bildschirm** starten und mit Google anmelden. Das konnte ich hier nicht testen.
- [ ] Auf dem echten iPhone mit Apple anmelden, Konto löschen, dann in den iPhone-Einstellungen unter deinem Namen → „Mit Apple anmelden“ nachsehen: Zugzy ist weg.

## E-Mail-Code (gewünscht seit 29.12.2026)

Ersetzt „Email: aus“ in Teil 1. Versand über Resend: kostenlos, 100 Mails am Tag, ab 18, auch privat (Bedingungen gelesen 29.12.2026).

- [ ] resend.com: Konto anlegen (du).
- [ ] Domains → `zugzy.app` hinzufügen, Region EU (Irland) wählen. Die angezeigten DNS-Einträge bei Namecheap ergänzen, vorhandene nicht ändern. DNSSEC bleibt, wie es ist.
- [ ] API Keys → Key „supabase“, nur „Sending access“.
- [ ] Supabase → Authentication → Emails → SMTP Settings: Host `smtp.resend.com`, Port `465`, User `resend`, Passwort = der Key (nur du), Absender `anmeldung@zugzy.app`, Name `Zugzy`.
- [ ] Supabase → Email Templates „Confirm signup“ **und** „Magic Link“: der Text muss `{{ .Token }}` zeigen, ohne Link.
- [ ] Email-Anbieter **an**, „Confirm email“ **an**, Hook `acct_token_hook` an (sperrt Passwörter).
- [ ] `VITE_ACCOUNTS=email,google,apple`.

## Nie tun

- Später bei E-Mail „Confirm email“ ausschalten: Dann könnte jemand Konten auf fremde Adressen anlegen.
- Eine zweite Seite über GitHub Pages im selben GitHub-Konto veröffentlichen, außer mit eigener Domain wie zugzy.app. Sie könnte die Anmeldungen der Web-App auslesen, weil sie dieselbe Adresse hat.
- Den Schlüssel „secret“ oder „service_role“ in App oder GitHub eintragen.

## Was geprüft ist

Stand 26.12.2026, alles gegen eine Nachbildung auf dem Mac, nie gegen die echte Datenbank:

- 70 Angriffe, geschrieben von DeepSeek: alle abgewehrt (`app/e2e-konto/angriff.mjs`). 60 davon treffen das echte SQL. 10 treffen nur die nachgebaute Anmeldung (Codes, Passwörter, Sitzungen); dort zählt am Ende der echte Supabase-Server.
- Anmelden, Abgleich, Abmelden, Löschen und neu Anmelden in Chrome und iPhone-Safari, dazu Barrierefreiheit. Im iPhone-Simulator: E-Mail und Google. Apple nur bis zum Fenster von Apple.
- Website von außen: SSL Labs „B“, Mozilla Observatory „B“ (75 von 100). Mehr geht mit GitHub Pages nicht, die Einstellungen gehören GitHub. Kritische Lücken: keine.
- Vier fremde KI-Modelle haben den Code auf Lücken durchgesehen. Berechtigte Hinweise sind behoben.
- Nicht geprüft: die echten Server von Supabase Auth, Google und Apple (dafür ist Teil 5 da). Eine Prüfung durch Menschen (Penetrationstest) kostet Geld.

Bekannte Grenzen: Punkte in der Rangliste meldet das Gerät selbst, wer schummeln will, kann das in Grenzen. 
