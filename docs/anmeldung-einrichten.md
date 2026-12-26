# Anmelden mit E-Mail, Google und Apple einschalten

Stand 26.12.2026. Die App ist fertig gebaut. Solange du Teil 5 nicht machst, zeigt sie keine Anmeldung.
E-Mail und Google gehen sofort. Apple braucht das Entwicklerkonto (99 € im Jahr).

Schlüssel und Passwörter gibst nur du ein, direkt auf den Seiten. Nie in Dateien oder Chats.

## 1. Supabase (15 Minuten)

- [ ] **SQL Editor:** diese drei Dateien aus dem Ordner `supabase/` nacheinander einfügen und **Run** drücken: `sicherheit.sql`, `melden.sql`, `account.sql`. Jedes Mal muss „Success“ kommen. (Schon gemacht? Dann überspringen.)
- [ ] **Authentication → Sign In / Providers → Email:** an. „Confirm email“ **an lassen**. „Email OTP expiration“: `600`. „Email OTP length“: `6`.
- [ ] Auf derselben Seite **aus**: „Allow anonymous sign-ins“ und „Allow manual linking“.
- [ ] **Authentication → URL Configuration:**
  - Site URL: `https://75wmfzcvmm-art.github.io/schach-trainer/`
  - Redirect URLs, genau diese zwei, ohne Sternchen: `https://75wmfzcvmm-art.github.io/schach-trainer/` und `app.zugzy://login`
- [ ] **Authentication → Audit Logs:** „Write audit logs to the database“ **aus**. Sonst bleiben Angaben gelöschter Konten in der Datenbank stehen.
- [ ] **Authentication → Hooks → „Customize Access Token“:** Typ Postgres, Schema `public`, Funktion `acct_token_hook`, einschalten. Das sperrt Anmeldungen mit Passwort. Zugzy hat keine Passwörter.

## 2. Mails mit dem Code (30 Minuten)

Supabase schickt selbst nur Mails an dich. Für alle anderen brauchst du einen Versanddienst. Mein Vorschlag: **Brevo** (Firma in der EU, 300 Mails am Tag kostenlos, evtl. mit Brevo-Zeile am Ende). So steht es auch in der Datenschutzerklärung. Nimmst du einen anderen Dienst, sag mir Bescheid.

- [ ] Konto bei brevo.com anlegen, Domain `zugzy.app` hinzufügen.
- [ ] Vertrag zur Auftragsverarbeitung: steht in Brevos [Nutzungsbedingungen](https://www.brevo.com/legal/termsofuse/), Anhang 3. Unterschreiben musst du nichts, nur als PDF ablegen.
- [ ] Einrichtung **von Hand** wählen, nicht automatisch. Sonst kann Brevo deinen strengen DMARC-Eintrag ersetzen.
- [ ] Bei Namecheap unter **Advanced DNS** eintragen: den Brevo-Code und die DKIM-Einträge.
- [ ] **Kein zweiter DMARC- oder SPF-Eintrag.** Zwei davon machen beide ungültig. Den vorhandenen DMARC-Eintrag (`_dmarc`) nur ergänzen, er lautet dann:
  `v=DMARC1; p=quarantine; adkim=s; aspf=s; rua=mailto:rua@dmarc.brevo.com`
- [ ] Warten, bis Brevo die Domain als bestätigt anzeigt (bis 48 Stunden). Klappt es nicht, sag mir Bescheid. Öffnungs- und Klick-Messung ausschalten, wenn Brevo sie anbietet.
- [ ] **Supabase → Authentication → Emails → SMTP Settings:** Absender `anmeldung@zugzy.app`, Name `Zugzy`, dazu Server, Port, Benutzer und SMTP-Schlüssel von Brevo.
- [ ] **Supabase → Authentication → Emails → Templates:** bei **„Magic link or OTP“** und bei **„Confirm sign up“** denselben Text eintragen. Es darf kein Link übrig bleiben.

  Betreff: `Dein Code für Zugzy`

  ```html
  <p>Dein Code für Zugzy:</p>
  <p style="font-size:28px;letter-spacing:4px"><strong>{{ .Token }}</strong></p>
  <p>Er gilt 10 Minuten. Gib ihn niemandem weiter.</p>
  <p>Du hast keinen Code angefordert? Dann musst du nichts tun.</p>
  ```
- [ ] **Authentication → Rate Limits:** 30 Mails pro Stunde reichen zum Start. Später erhöhen.

## 3. Google (15 Minuten)

- [ ] console.cloud.google.com → neues Projekt „Zugzy“ → **Google Auth Platform**.
- [ ] **Branding:** Name Zugzy, support@zugzy.app, Startseite `https://zugzy.app`, Datenschutz `https://zugzy.app/datenschutz.html`.
- [ ] **Audience:** „External“, dann **„Publish app“**. Sonst können sich nur Testpersonen anmelden.
- [ ] **Data Access:** nur `openid`, `email` und `profile`.
- [ ] **Clients → Create client → Web application.** Bei „Authorized redirect URIs“ die Callback-URL einfügen, die Supabase beim Google-Anbieter anzeigt.
- [ ] Client-ID und Secret in **Supabase → Providers → Google** eintragen, einschalten. „Skip nonce checks“ bleibt **aus**.

## 4. Apple (30 Minuten, nach Freischaltung des Entwicklerkontos)

Auf developer.apple.com → Certificates, Identifiers & Profiles:

- [ ] **App ID** `app.zugzy`: „Sign in with Apple“ anhaken.
- [ ] **Services ID** `app.zugzy.web` anlegen, „Sign in with Apple“ → Configure: Domain und Return URL so, wie Supabase sie beim Apple-Anbieter anzeigt.
- [ ] **Key** mit „Sign in with Apple“ anlegen. Die `.p8`-Datei gibt es nur einmal: im Passwort-Manager sichern.
- [ ] **Supabase → Providers → Apple:** Client IDs `app.zugzy.web,app.zugzy` (genau diese Reihenfolge). Das Secret erzeugst du mit dem Werkzeug in der [Supabase-Anleitung](https://supabase.com/docs/guides/auth/social-login/auth-apple).
- [ ] **Kalender:** alle 5 Monate das Secret erneuern. Nach 6 Monaten läuft es ab, dann geht Apple im Browser nicht mehr. Die iPhone-App ist davon nicht betroffen.
- [ ] **Edge Functions → Deploy a new function:** Name `apple-widerruf`, Inhalt aus `supabase/functions/apple-widerruf/index.ts`. Unter **Secrets** eintragen: `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` (Inhalt der `.p8`-Datei). Damit endet beim Löschen des Kontos auch die Verbindung bei Apple.

## 5. Einschalten

- [ ] Zuerst die **Website** hochladen (Datenschutz nennt dann schon das Konto).
- [ ] **GitHub → schach-trainer → Settings → Secrets and variables → Actions → Variables:** `VITE_ACCOUNTS` = `email,google`. Mit Apple: `email,google,apple`.
- [ ] Für die iPhone-App dieselbe Zeile in `app/.env.ios.local`: `VITE_ACCOUNTS=email,google,apple`. Google ohne Apple lehnt der App Store ab.
- [ ] **App** hochladen (GitHub Desktop → „Push origin“).

## 6. Selbst testen (10 Minuten)

- [ ] Mit E-Mail anmelden, an eine Adresse, die nicht zu Supabase gehört. Kommt der Code?
- [ ] Am zweiten Gerät mit Google und derselben Adresse anmelden: gleicher Lernstand?
- [ ] „Auf allen Geräten abmelden“, dann das andere Gerät ansehen.
- [ ] „Konto löschen“. In Supabase unter Authentication → Users ist der Eintrag weg.
- [ ] Web-App vom **iPhone-Home-Bildschirm** starten und mit Google anmelden. Das konnte ich hier nicht testen.
- [ ] Auf dem echten iPhone mit Apple anmelden, Konto löschen, dann in den iPhone-Einstellungen unter deinem Namen → „Mit Apple anmelden“ nachsehen: Zugzy ist weg.

## Nie tun

- „Confirm email“ ausschalten: Dann könnte jemand Konten auf fremde Adressen anlegen.
- Eine zweite Seite über GitHub Pages im selben GitHub-Konto veröffentlichen, außer mit eigener Domain wie zugzy.app. Sie könnte die Anmeldungen der Web-App auslesen, weil sie dieselbe Adresse hat.
- Den Schlüssel „secret“ oder „service_role“ in App oder GitHub eintragen.

## Was geprüft ist

Stand 26.12.2026, alles gegen eine Nachbildung auf dem Mac, nie gegen die echte Datenbank:

- 70 Angriffe, geschrieben von DeepSeek: alle abgewehrt (`app/e2e-konto/angriff.mjs`). 60 davon treffen das echte SQL. 10 treffen nur die nachgebaute Anmeldung (Codes, Passwörter, Sitzungen); dort zählt am Ende der echte Supabase-Server.
- Anmelden, Abgleich, Abmelden, Löschen und neu Anmelden in Chrome und iPhone-Safari, dazu Barrierefreiheit. Im iPhone-Simulator: E-Mail und Google. Apple nur bis zum Fenster von Apple.
- Website von außen: SSL Labs „B“, Mozilla Observatory „B“ (75 von 100). Mehr geht mit GitHub Pages nicht, die Einstellungen gehören GitHub. Kritische Lücken: keine.
- Vier fremde KI-Modelle haben den Code auf Lücken durchgesehen. Berechtigte Hinweise sind behoben.
- Nicht geprüft: die echten Server von Supabase Auth, Google und Apple (dafür ist Teil 6 da). Eine Prüfung durch Menschen (Penetrationstest) kostet Geld.

Bekannte Grenzen: Punkte in der Rangliste meldet das Gerät selbst, wer schummeln will, kann das in Grenzen. Fordert jemand massenhaft Codes an, ist das Mail-Limit der Stunde aufgebraucht. Passiert das, baue ich ein Captcha ein (in Supabase nicht vorher einschalten, sonst geht keine Anmeldung mehr).
