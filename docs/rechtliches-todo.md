# Rechtlich sauber vor dem Geldverdienen – Prüfung und Todo

Stand 25.12.2026. Keine Rechtsberatung. Vor dem ersten Verkauf sollte ein Anwalt für IT-Recht die erledigte Liste einmal gegenprüfen (Pauschalpakete kosten etwa 200–500 €).

## Klagerisiko, geprüft 29.12.2026

Keine Rechtsberatung. Ganz ausschließen lässt sich eine Klage oder Abmahnung nie.

| Rang | Risiko | Was hilft | Wer |
|---|---|---|---|
| 1 | Impressum (§ 5 DDG) | Seite gebaut, noch hochladen; Telefon oder zweiter schneller Kontaktweg fehlt | Tobias |
| 2 | Datenschutz ist „Entwurf“ (Verantwortlicher ergänzt, noch hochladen) | prüfen lassen | Tobias |
| 3 | Kein Auftragsverarbeitungsvertrag mit Supabase | Supabase → Organization → Legal Documents | Tobias |
| 4 | Stockfish (GPL) im App Store | Lizenz und Quellcode-Links sind drin, Restrisiko; ganz weg nur ohne Stockfish | entschieden: bleibt |
| 5 | chess.com-Abfrage | Hilfeseite erlaubt die API, auch gewerblich, ohne Kopieren und mit Hinweis „nicht verbunden“ (Treffer einer Websuche, Seite nicht selbst gelesen); Mail trotzdem schicken | Tobias |
| 6 | Markenname | TMview: kein Treffer für „Zugzy“ (29.12.2026); ähnliche Zeichen nicht geprüft | erledigt |

Quellen: [e-Recht24 App-Impressum](https://www.e-recht24.de/impressum/10176-app-impressum.html), [chess.com Hilfe](https://support.chess.com/en/articles/9650547), [TMview](https://www.tmdn.org/tmview/).

## Stand vor dem Start (25.12.2026)

Version 1: nur iPhone, kostenlos, ohne Käufe, ohne Werbung, Konto freiwillig (Anmelden mit E-Mail, Google oder Apple).

| Punkt | Stand |
|---|---|
| 1 Impressum | offen: Anschrift fehlt |
| 2 Datenschutz | für iPhone-App, Profil, Liga und Meldungen neu geschrieben (Website, noch nicht hochgeladen); Prüfung offen |
| 3 Stockfish (GPL) | bleibt, Lizenz und Quellcode-Links in der App; Restrisiko |
| 4 Stimme | ElevenLabs-Plan „Creator“ aktiv; Rechnungen ablegen |
| 5 Namen | Melden, Blockieren, Filter und Sperrliste gebaut; `supabase/melden.sql` muss noch laufen |
| 11 Web-Hülle (4.2) | iPhone-App mit Mitteilungen, Vibration, Teilen, komplett offline; Urteil liegt bei Apple |
| 12 chess.com | Mail-Entwurf liegt bereit, nicht verschickt |
| 19 Rangliste | eigene Rangliste bleibt, kein Game Center |
| 20 Support-Seite | online |
| 21 Store-Datenschutz | Angaben und Privacy-Manifest fertig, stimmen überein |
| 22 In-App-Kauf | entfällt in Version 1 |
| 23 Altersfreigabe, Export | Antworten in [app-store-angaben.md](app-store-angaben.md) |

Ältere Texte unten zeigen den Stand ihres Datums.

## Ziel: App im App Store – was sich dadurch ändert

Wir bauen eine iPhone-App (Capacitor) für den App Store. Damit gelten zusätzlich Apples Prüfregeln, und manche Punkte werden wichtiger, andere unwichtiger.

**Wichtiger:**
- **GPL (Punkt 3)** wird zur Weichenfrage. Apples Nutzungsbedingungen gelten als unvereinbar mit der GPL, und ein Rechteinhaber kann die App entfernen lassen (Fall VLC 2011). Für den Store empfehle ich jetzt Weg B: das Brett durch eine MIT-Bibliothek ersetzen und Stockfish nur behalten, wenn wir den Quellcode offen anbieten. Alternativ fällt Stockfish ganz weg und wir nutzen die Cloud-Bewertung.
- **Rangliste (Punkte 5, 6, 7, 14):** Neue Möglichkeit **Game Center**. Apple stellt die Rangliste, Namen, Moderation, Kinderschutz und Datenschutz, und wir brauchen kein Supabase mehr für die Rangliste. Siehe 19.
- **Anbieterangaben:** Wer in der EU Geld verdient, muss im App Store als „Händler“ Adresse, Telefon und E-Mail öffentlich angeben (EU-Gesetz über digitale Dienste, DSA). Punkt 1 betrifft also auch den Store.

**Unwichtiger:**
- **Datenverlust (Punkt 9):** In einer echten App gilt die 7-Tage-Löschung von Safari nicht, die Daten liegen in der App und sind im iCloud-Backup. Cloud-Sync bleibt sinnvoll, ist aber nicht mehr dringend.
- **Verkaufen (Punkt 10):** Verkäufe laufen über Apples In-App-Käufe. Apple regelt Steuer, Rechnungen und Rückerstattung. Eigene AGB und Widerrufsbelehrung entfallen, Apples Standard-EULA reicht.
- **Content-Security-Policy (Punkt 14):** Die App-Dateien liegen im Gerät, Fremdcode kommt nur über ein Update. Sie ist weiter nützlich, aber nicht mehr eilig.

### Entscheidungen (12.12.2026)
- **GPL:** Das Brett wird durch eine Bibliothek mit MIT-Lizenz ersetzt. Stockfish bleibt als eigenständiges Programm im Gerät, mit Lizenztext und Link zum Quellcode. Restrisiko: Stockfish selbst bleibt GPL. Das ist im Store üblich, aber nicht völlig risikofrei.
- **Konto:** Anmeldung per E-Mail, selbst gewählter Name, eigenes Konto. Daraus folgen: Konto in der App löschbar (Apple 5.1.1), Melden und Filtern von Namen (Apple 1.2), Altersfrage vor dem öffentlichen Namen, E-Mail als personenbezogenes Datum in Datenschutzerklärung und Store-Angaben, Auftragsverarbeitungsvertrag mit Supabase und EU-Region. Bonus: Lernstand-Sync wird möglich (Punkt 9A).

- **Supabase (12.12.2026):** Region Irland (EU). Der Vertrag zur Auftragsverarbeitung (DPA Version 2.1 vom 7.12.2026) gilt automatisch mit Supabases Nutzungsbedingungen, ebenso die EU-Standardvertragsklauseln (Abschnitt 12.2). Eine eigene Unterschrift ist nicht nötig. Datenbank und Backups liegen in Irland, Logs und Betriebsdaten können laut Abschnitt 6.1 anderswo verarbeitet werden. Das gehört in die Datenschutzerklärung, mit Link zur Liste der Unterauftragnehmer.
- **Brevo (26.12.2026):** verworfen, erlaubt nur berufliche Nutzung (Bedingungen 1.3). Anmeldung per E-Mail-Code ist aus.
- **International:** Die App soll international werden. Dafür braucht es eine englische Fassung von App, Store-Texten, Datenschutzerklärung und Nutzungsbedingungen. Außerdem gelten dann Gesetze anderer Länder: in den USA COPPA (unter 13, das ist abgedeckt) und die Datenschutzgesetze der Bundesstaaten wie CCPA, im Vereinigten Königreich UK-GDPR. Der Name muss in allen Märkten funktionieren und darf keine Marke verletzen.

- **Name (12.12.2026):** Zuerst „Kibitzo“ gewählt, dann verworfen: kibitzo.com ist eine aktive Schach-Trainings-App mit fast gleichem Konzept (Verwechslungsgefahr). Jetzt **„Zugzy“** (von Zugzwang). Geprüft am 12.12.2026: zugzy.com nur zum Verkauf bei HugeDomains (kein Produkt), zugsy.com ebenfalls zum Verkauf (Atom); zugzy.app und zugsy.app laut .app-Registry (RDAP) nicht registriert, zugzy.de frei (DENIC); kein App-Store-Treffer; Websuche ohne Schach-Produkt; US-Markenregister (USPTO) ohne Treffer für „zugzy“/„zugz“. Offen: EUIPO und DPMA selbst prüfen. App-Symbol (Pferd auf dem Brett, KI-Bild von Tobias) in docs/brand/app-symbol/.

- **Figur/Logo-Vorlage (12.12.2026):** Die gewünschte Kibitzo-Figur entstand, indem ein Bild aus dem Internet einer KI gegeben wurde. Das ist eine Bearbeitung eines fremden Werks (§ 23 UrhG) und darf ohne Erlaubnis des Urhebers nicht in App, Logo oder Store genutzt werden. Lösung: Quelle und Lizenz klären, oder die Figur neu und eigenständig erstellen lassen (Illustrator mit Rechteübertragung, oder KI nur mit Textbeschreibung, ohne das fremde Bild). Quelle geprüft: pngtree.com (pngtree-cute-cartoon-blue-horse-chess-piece-illustration). Laut pngtree-Lizenz (pngtree.com/content-license-agreement, gelesen 12.12.2026): kostenlos nur privat; Individual-Plan „Not for embedded use – software applications“; Enterprise „Not for use in trademark registration – logos, cartoon images“. Also für App und Logo nicht nutzbar → eigene Figur.

- **Pferd im App-Symbol (13.12.2026):** Das heutige Pferd (docs/brand/app-symbol/horse.png) ist nicht die verworfene pngtree-Bearbeitung, sondern wurde danach von Tobias mit ChatGPT (kostenloser Tarif) neu erzeugt, nur aus einer Textbeschreibung. Nutzung erlaubt: Laut OpenAI gehört die Ausgabe dem Nutzer, inklusive Verkauf und Merchandise, egal ob kostenloser oder bezahlter Tarif ([Hilfeartikel](https://help.openai.com/en/articles/6783457-what-is-chatgpt), [EU-Nutzungsbedingungen vom 16.1.2026](https://openai.com/policies/eu-terms-of-use/), gelesen 13.12.2026). Bedingungen: Rechte anderer nicht verletzen; nicht behaupten, ein Mensch habe es gezeichnet. Restrisiken: (1) Die Textbeschreibung entstand nach der verworfenen Vorlage, deshalb vor dem Store-Start mit dem pngtree-Bild vergleichen. (2) Reine KI-Bilder sind meist nicht urheberrechtlich geschützt, andere könnten das Pferd also nachnutzen. Für den Schutz als Marke: anwaltlich prüfen lassen oder von einem Illustrator eine eigene Fassung mit Rechteübertragung zeichnen lassen. Keine Rechtsberatung.

- **Brett ohne GPL (12.12.2026):** chessground entfernt, eigenes Brett (src/ui/components/Board.tsx, boardModel.ts) ohne Einblick in chessground-Code geschrieben. Figuren „cburnett“ direkt von Wikimedia Commons unter der dort angebotenen BSD-3-Lizenz, Hinweis in LICENSES.txt. Produktions-Abhängigkeiten jetzt nur MIT/BSD/ISC/OFL. Verbleibende GPL-Software: Stockfish (public/engine) – klären, ob es für den App Store bleiben kann (Quellcode-Angebot) oder durch eine Server-/andere Engine ersetzt wird.

### Reihenfolge für die App-Store-Einreichung
1. Entscheidung GPL (3) und Rangliste: Game Center oder eigene (19)
2. Impressum und Händlerangaben (1), Datenschutzerklärung als Webseite mit URL (2), Support-Seite (20)
3. Stimme lizenzrechtlich klären (4)
4. Löschknopf (8), Hinweise an Eingabefeldern (16), chess.com-Hinweis (12)
5. Capacitor-App mit echten iPhone-Funktionen (11), Datenschutz-Angaben und Privacy-Manifest (21)
6. In-App-Kauf mit „Käufe wiederherstellen“ (22), Altersfreigabe und Exportangaben (23)
7. Kontrast und Tastatur (17), ehrliche Store-Texte (18), Fehler melden (15)

### 19. Rangliste im App Store
- **A ★ Game Center:** Apples eigene Bestenliste. Namen, Freundschaften, Melden, Kinderschutz und Datenschutz übernimmt Apple. Unsere Supabase-Rangliste fällt weg, die Punkte 5, 6, 7 und 14 erledigen sich größtenteils. Nachteil: nur auf Apple-Geräten, und die Web-Version hat keine Rangliste.
- **B Eigene Rangliste behalten:** Mit vergebenen Namen (5B), Löschfunktion, Begrenzungen (14A) und Auftragsverarbeitungsvertrag (7A). Sie funktioniert überall, aber wir tragen die Verantwortung.

### 20. Support-Seite und Kontakt (Apple-Pflicht)
**Erledigt 12.12.2026 (A):** zugzy.app mit Hilfe- und Datenschutzseite, support@zugzy.app, Links in den Einstellungen der App. Impressum fehlt noch (Punkt 1).
- **A ★ Eine Seite für alles:** Eine einfache Webseite auf GitHub Pages mit Support, Impressum, Datenschutz und Kontakt-E-Mail. Die URL kommt in App Store Connect und in die Einstellungen der App.
- **B Kontaktformular-Dienst:** Ein externer Support-Dienst, etwa ein Helpdesk. Das ist bequemer, kommt aber als weiterer Datenverarbeiter in die Datenschutzerklärung.

### 21. Datenschutz-Angaben im Store und Privacy-Manifest
**Vorbereitet 12.12.2026:** Antworten für „App Privacy“ je nach Ranglisten-Variante und Inhalt des Privacy-Manifests in [app-store-angaben.md](app-store-angaben.md). Das Manifest selbst entsteht mit der Capacitor-App.
Apple verlangt die „App Privacy“-Angaben und eine Datei PrivacyInfo.xcprivacy, auch für Capacitor-Plugins.
- **A ★ Datensparsam angeben:** Mit Game Center oder vergebenen Namen kann „Keine Daten erfasst“ bzw. fast keine angegeben werden. Das Manifest legen wir aus den Plugin-Angaben an.
- **B Ausführlich angeben:** Mit eigener Rangliste und Absturzberichten müssen „Kennungen“ und „Nutzungsdaten“ angegeben werden. Das ist erlaubt, wirkt im Store aber weniger vertrauenswürdig.

### 22. In-App-Kauf richtig bauen (Apple 3.1.1/3.1.2)
- **A ★ Einmalkauf „Vollversion“:** Einfache Regeln, nur ein Knopf „Käufe wiederherstellen“ ist Pflicht, kein Abo-Aufwand.
- **B Abo:** Preis, Laufzeit, Verlängerung und Links zu Datenschutz und EULA müssen vor dem Kauf sichtbar sein, dazu eine Testphase. Das bringt mehr Umsatz auf Dauer, aber Apple prüft hier besonders streng.

### 23. Altersfreigabe und Exportangaben
**Vorbereitet 12.12.2026 (A):** Angaben in [app-store-angaben.md](app-store-angaben.md).
- **A ★ Ehrlich ausfüllen:** Altersfreigabe 4+ bzw. passende Stufe (die Rangliste kann sie anheben). Beim Export „nur Standard-HTTPS“ angeben (ITSAppUsesNonExemptEncryption = false). Nicht in die Kinder-Kategorie, wegen der strengen Regeln.
- **B Kinder-Kategorie:** Ohne Rangliste, ohne Links nach außen und ohne Käufe ohne Elternsperre. Das erschließt eine große Zielgruppe, ist aber sehr streng.

## Die 15 häufigsten Gründe, warum KI-gebaute („vibe-coded“) Apps Ärger bekommen

| # | Grund | Unsere App heute |
|---|-------|------------------|
| 1 | Keine oder falsche Datenschutzerklärung | ⚠️ Entwurf auf zugzy.app/datenschutz.html, rechtliche Prüfung offen |
| 2 | Fehlendes Impressum (Deutschland, auch in Apps) | ❌ fehlt (Vorlage bereit, Adresse offen) |
| 3 | Tracker, Cookies, Google Fonts ohne Einwilligung | ✅ kein Tracking, Schrift lokal |
| 4 | Offene Datenbank (Supabase ohne RLS) | ✅ RLS an, Zugriff nur über Funktionen |
| 5 | Geheime Schlüssel im Frontend oder im Git-Verlauf | ✅ nur der öffentliche anon-Key, Verlauf sauber |
| 6 | Open-Source-Lizenzverstöße (GPL) | ⚠️ Brett ersetzt, Figuren BSD; Stockfish GPL mit Quellcode-Hinweis in LICENSES.txt |
| 7 | Fremde Inhalte/Medien ohne Lizenz (Bilder, Stimmen, Daten) | ⚠️ Gambi-Stimme: Plan „Creator“ aktiv, Rechnungen als Nachweis ablegen |
| 8 | Fremde Marken und Namen | ✅ „nicht mit chess.com verbunden“ in App und Website, keine chess.com-Bewertung mehr |
| 9 | Kinder und Altersgrenzen | ✅ Rangliste und Konto ab 16 (App und Server) |
| 10 | Nutzerinhalte ohne Melde- oder Sperrfunktion | ⚠️ Melden, Blockieren, Filter gebaut (25.12.2026); `melden.sql` muss noch laufen |
| 11 | Keine Löschung und Auskunft | ✅ „Alle meine Daten löschen“, Auskunft per support@zugzy.app |
| 12 | Verbraucherrecht beim Bezahlen (Widerruf, Abo-Kündigung, Preise) | ❌ noch nichts vorbereitet |
| 13 | App-Store-Ablehnung (Web-Hülle, Bezahlpflicht über Apple, Datenschutz-Angaben) | ⚠️ eigene iPhone-App gebaut (25.12.2026); 4.2 entscheidet Apple |
| 14 | Barrierefreiheit (BFSG seit Juni 2025) | ✅ vermutlich ausgenommen; WCAG AA automatisch geprüft (axe) |
| 15 | Datenverlust und Abstürze bei zahlenden Nutzern | ✅ dauerhafter Speicher, Sicherungs-Erinnerung, „Problem melden“ |

## Todo – je zwei Lösungswege

Reihenfolge = Wichtigkeit. ★ = meine Empfehlung.

### 1. Impressum fehlt
**Vorbereitet 12.12.2026:** Vorlage mit Platzhaltern in [impressum-vorlage.md](impressum-vorlage.md). Wartet auf deine Entscheidung zur Adresse.
- **A ★ Impressums-Adresse mieten:** Einen Anschrift-Dienst (etwa 10–20 € im Monat) nutzen, damit nicht deine Wohnadresse öffentlich wird. Impressum in Einstellungen und auf der Website.
- **B Eigene Adresse:** Kostenlos, aber deine Privatadresse steht dann für alle sichtbar in der App.

### 2. Datenschutzerklärung fehlt
Inhalt: GitHub Pages (Server-Logs, USA), Supabase (Rangliste), chess.com-Abfrage, lokale Speicherung, keine Tracker, Rechte der Nutzer.
- **A ★ Generator mit Abmahnschutz:** Etwa eRecht24 oder IT-Recht-Kanzlei, ungefähr 10–20 € im Monat, mit Aktualisierungen.
- **B Selbst schreiben:** Die Datenfluss-Liste aus dieser Prüfung dient als Grundlage, ein Anwalt prüft einmal. Günstiger, aber die Aktualisierung liegt bei uns.

### 3. GPL-Lizenz und Verkauf
**Stand 13.12.2026:** Brett ersetzt (eigener Code), Figuren BSD (alle 12 Dateien mit Wikimedia Commons abgeglichen, vollständiger Lizenztext in LICENSES.txt). Dort stehen jetzt auch die Lizenztexte aller übrigen mitgelieferten Bibliotheken und der Schrift Nunito; bei neuen Abhängigkeiten ergänzen. Für Stockfish stehen in LICENSES.txt jetzt die genauen Quellcode-Links (Paket 19.0.1, stockfish.js v19.0.1, Stockfish sf_19) und ein Angebot, den Quellcode zuzuschicken; die mitgelieferten Dateien sind nachweislich unverändert. Offen: Entscheidung für den App Store.
Von den mitgelieferten fremden Bausteinen steht nur noch Stockfish unter GPL. Verkaufen ist erlaubt, aber der Quellcode muss offen bleiben. Apples Nutzungsregeln gelten als schwer vereinbar mit der GPL: VLC flog deshalb 2011 aus dem Store. Stockfish hat 2021 ChessBase wegen eines GPL-Verstoßes verklagt.
- **A ★ GPL behalten, offen verdienen:** Quellcode öffentlich auf GitHub lassen und in der App „Quellcode“ verlinken. Geld kommt über Abo, Inhalte oder Komfort, nicht über geheimen Code. Restrisiko: Apple-Konflikt, falls sich ein Rechteinhaber beschwert.
- **B GPL ausbauen:** Brett durch eine Bibliothek mit MIT-Lizenz ersetzen (z. B. cm-chessboard), Figuren mit freier Lizenz, Stockfish nicht mehr mitliefern, sondern die Lichess-Cloud-Bewertung nutzen. Dann ist geschlossener Code möglich, aber es ist viel Arbeit, und die Analyse geht offline nicht mehr.

### 4. Lizenz der Gambi-Stimme (ElevenLabs)
Im kostenlosen Plan von ElevenLabs ist die kommerzielle Nutzung nicht erlaubt.
- **A ★ Bezahlten Plan nutzen:** Prüfen, mit welchem Plan die Sprachdateien und das Video erzeugt wurden. Falls es der kostenlose war, einen Monat Starter-Plan nehmen, alles neu erzeugen und die Rechnung als Nachweis ablegen.
- **B Andere Stimme:** Selbst einsprechen oder die eingebaute Sprachausgabe des Geräts nutzen. Das ist lizenzfrei, klingt aber weniger nach Gambi.

### 5. Ranglisten-Namen sind Nutzerinhalte
Apple verlangt dafür eine Meldefunktion, eine Sperrmöglichkeit und eine Kontaktadresse (Richtlinie 1.2).
- **A Melden und löschen:** Meldeknopf an jedem Namen, eine Supabase-Tabelle für Meldungen, du löschst per Klick, Kontaktadresse in der App.
- **B ★ Keine freien Namen:** Namen werden vergeben, etwa „Mutiger Springer 42“, mit Würfel-Knopf. Dann gibt es nichts zu moderieren, und das löst Punkt 6 gleich mit.

### 6. Kinder und Rangliste
**Erledigt 12.12.2026 (A, ohne vergebene Namen):** Rangliste und Konto erst ab 16, mit Häkchen vor dem Anlegen eines Namens (auch auf dem Server geprüft, `supabase/sicherheit.sql`). Wer schon vorher drin war, muss das Alter einmal bestätigen oder wird gelöscht; bis dahin ist er für andere unsichtbar. Das Alter wird nicht nachgeprüft (Selbstauskunft).
Schach zieht Kinder an. In Deutschland brauchen unter 16-Jährige für öffentliche Profile die Einwilligung der Eltern (DSGVO Art. 8).
- **A Altersfrage:** Vor dem Eintritt in die Rangliste nach dem Alter fragen. Unter 16 gibt es nur einen vergebenen Namen oder keine Rangliste.
- **B ★ Rangliste ohne persönliche Angaben:** Mit vergebenen Namen (5B) ist das Alter für die Rangliste egal.

### 7. Auftragsverarbeitung und Serverstandort
- **A ★ Vertrag und EU-Region:** Den Auftragsverarbeitungsvertrag (DPA) mit Supabase im Dashboard abschließen und die Region prüfen (EU, sonst umziehen). GitHub in der Datenschutzerklärung nennen.
- **B EU-Hoster:** Website zu einem EU-Hoster umziehen, etwa Hetzner, Bunny oder Cloudflare Pages in der EU. In der App-Store-Version liegen die Dateien ohnehin im Gerät.

### 8. „Alle Daten löschen“ fehlt
**Erledigt 12.12.2026 (A):** Knopf „Alle meine Daten löschen“ in den Einstellungen, mit Bestätigung und „Vorher Sicherung herunterladen“. Löscht zuerst Ranglisten-Eintrag und Konto auf dem Server (ohne Verbindung wird gar nichts gelöscht), dann Lernstand, Karten, Einstellungen und die Datenbanken der Vorgänger-App; danach startet die App frisch.
Das betrifft DSGVO Art. 17 und Apples Richtlinie 5.1.1.
- **A ★ Löschknopf:** Knopf „Alle meine Daten löschen“ in den Einstellungen, der Rangliste und lokalen Lernstand entfernt, mit Sicherheitsfrage und Angebot, vorher eine Sicherung zu exportieren.
- **B Nur Anleitung:** Hinweis in der Datenschutzerklärung (App löschen + E-Mail für die Rangliste). Möglich, aber für den App Store zu dünn.

### 9. Datenverlust bei zahlenden Nutzern
**Erledigt 12.12.2026 (B):** Dauerhafter Speicher wird beim Start angefragt, die Startseite erinnert an eine Sicherung, Hinweis in den Nutzungsbedingungen. Konto mit Cloud-Sync (A) ist gebaut (Fassung vom 26.12.2026) und wird mit `anmeldung-einrichten.md` eingeschaltet.
iOS löscht die Daten von Webseiten nach 7 Tagen ohne Nutzung, wenn die App nicht auf dem Homescreen liegt. Bei vollem Speicher geht ebenfalls etwas verloren.
- **A Konto mit Cloud-Sync:** Anmeldung über Supabase mit Apple oder E-Mail, der Lernstand wird gesichert. Das ist ohnehin auf der Liste, und Käufe hängen daran.
- **B ★ Erst einmal günstig absichern:** Dauerhaften Speicher anfordern (`navigator.storage.persist()`) und nach Möglichkeit automatisch sichern, etwa wöchentlich mit „Sicherung exportieren“ in die Dateien-App. In der Capacitor-App wird nativ gespeichert. Danach A.

### 10. Rechtlich verkaufen
Dazu gehören Gewerbe, Steuern, Widerruf, Abo-Kündigung und Preise.
- **A ★ Nur über App Store und Play Store:** Apple und Google sind die Verkäufer, sie kümmern sich um Mehrwertsteuer, Rechnungen und Widerruf. Wir brauchen nur kurze Nutzungsbedingungen (Apples Standard-EULA reicht) und ein Gewerbe, eventuell als Kleinunternehmer.
- **B Im Web verkaufen:** Über einen Anbieter, der selbst als Verkäufer auftritt, etwa Paddle oder Lemon Squeezy. Dafür brauchen wir eigene AGB, eine Widerrufsbelehrung, den Knopf „zahlungspflichtig bestellen“ und einen Kündigungsbutton für Abos (§ 312k BGB). Das bringt mehr Marge, aber mehr Pflichten.

### 11. Apple lehnt reine Web-Hüllen ab (Richtlinie 4.2)
- **A ★ Capacitor mit echten iPhone-Funktionen:** Erinnerungen, Vibration, Offline-Betrieb, ein Widget und „Mit Apple anmelden“. Dazu Datenschutz-Angaben im Store („keine Daten gesammelt“ außer Rangliste).
- **B Erst Android und Web:** Zuerst Google Play (lockerer) und die Web-Version monetarisieren, iOS später.

### 12. chess.com und Lichess
**Nachtrag 12.12.2026:** Eigene Zugbewertung statt chess.com-ähnlicher Klassen, keine chess.com-Genauigkeit mehr. Hinweis „nicht verbunden“ auch auf der Startseite von zugzy.app. Entwurf einer Mail an legal@chess.com: docs/mail-chesscom-entwurf.md (Tobias schickt sie).
**Erledigt 12.12.2026 (A), bis auf die Kennung:** „Nicht mit chess.com verbunden“ an allen chess.com-Feldern und im Info-Bereich unten in den Einstellungen, Lichess als Quelle genannt, Abfragen laufen schon nacheinander. Eine eigene Kennung (User-Agent mit Kontaktadresse) kann der Browser nicht setzen; in der Capacitor-App nachholen.
- **A ★ Hinweis und Regeln einhalten:** In der App „Nicht mit chess.com verbunden“ angeben, die API-Regeln von chess.com einhalten (Abfragen nacheinander, Kennung mit Kontaktadresse), Lichess als Datenquelle nennen (Puzzles und Partien CC0).
- **B Nur Lichess:** chess.com-Import entfernen und nur Lichess nutzen (offene API, freie Daten). Das ist rechtlich am einfachsten, aber viele Nutzer spielen auf chess.com.

### 13. Barrierefreiheit (BFSG)
**Erledigt 12.12.2026 (A):** Ausnahme als Kleinstunternehmen und der freiwillige Stand festgehalten in [barrierefreiheit.md](barrierefreiheit.md).
Kleinstunternehmen mit weniger als 10 Mitarbeitern und höchstens 2 Mio. € Umsatz sind bei Dienstleistungen ausgenommen.
- **A ★ Ausnahme festhalten, Grundlagen pflegen:** Die Ausnahme schriftlich festhalten und trotzdem Kontraste und die Bedienung per Bildschirmleser einmal prüfen. Das kommt allen zugute.
- **B Vollständig nach WCAG AA:** Alles prüfen und eine Barrierefreiheitserklärung veröffentlichen. Das wird nötig, sobald wir wachsen.

### 14. Sicherheit verfeinern
**Erledigt 12.12.2026 (A):** CSP im fertigen Build (nur eigene Seite, chess.com und das Supabase-Projekt; eingeschleuste Skripte werden blockiert, geprüft). Neue Namen höchstens 5 pro Stunde und Anschluss, 200 pro Stunde insgesamt (`supabase/sicherheit.sql`, muss noch in Supabase ausgeführt werden). Bleibt offen: Punktestände meldet die App selbst, wer die Schnittstelle direkt aufruft, kann schummeln (nur mit B lösbar).
Die Rangliste ist heute schon dicht. Es fehlen eine Content-Security-Policy und ein Schutz gegen Massen-Anmeldungen.
- **A ★ CSP und Begrenzung:** Eine CSP in index.html, die nur die eigene Seite, Supabase und chess.com erlaubt. In den Supabase-Funktionen begrenzen, wie viele Anmeldungen und Einträge pro Kennung möglich sind.
- **B Geräteprüfung:** Rangliste nur noch aus der Store-App mit Apple App Attest bzw. Play Integrity. Das ist sehr sicher, aber aufwendig, und die Web-Version ist ohne Rangliste.

### 15. Fehler, Haftung, Gewährleistung
**Teilweise erledigt 12.12.2026:** Knopf „Problem melden“ (E-Mail mit Version und letzter Fehlermeldung). Nutzungsbedingungen als Entwurf auf zugzy.app/nutzungsbedingungen.html, verlinkt in App und Website-Fußzeile. Offen: rechtliche Prüfung.
Bei bezahlten digitalen Produkten müssen wir eine Zeit lang Updates liefern (§ 327f BGB). Fehler bemerken wir heute nicht.
- **A ★ Fehler melden und Nutzungsbedingungen:** Ein Knopf „Problem melden“ öffnet eine vorausgefüllte E-Mail mit App-Version und letzter Fehlermeldung, ohne Tracking. Dazu Nutzungsbedingungen mit üblicher Haftungsbegrenzung.
- **B Absturzberichte mit Einwilligung:** Etwa ein selbst gehostetes Sentry oder GlitchTip, nur mit Einwilligung. Das ist genauer, braucht aber eine Datenschutz-Ergänzung und einen Server.

## Abgleich mit dem Video „20 things to ask Claude so your site doesn't get sued“

| # | Punkt aus dem Video | Unsere App | Wo in der Todo |
|---|---|---|---|
| 1 | Datenschutzerklärung | ⚠️ Entwurf online | 2 |
| 2 | Nutzungsbedingungen | ⚠️ Entwurf online | 10, 15 |
| 3 | Cookie-Richtlinie | ✅ keine Cookies; lokale Speicherung ist technisch nötig, kommt in die Datenschutzerklärung | 2 |
| 4 | Cookie-Einwilligung | ✅ nicht nötig, solange kein Tracking dazukommt | – |
| 5 | Rückerstattung | ❌ noch nichts | 10 (im Store regelt Apple/Google das) |
| 6 | Einwilligung bei Formularen | ✅ Hinweis mit Datenschutz-Link an allen Feldern | 16 |
| 7 | Nur nötige Daten | ✅ sehr sparsam | – |
| 8 | Analyse-Tracking | ✅ keins | – |
| 9 | Eingebettete Fremdinhalte | ✅ keine Einbettungen; Abfragen an chess.com und Supabase | 2, 12 |
| 10 | Barrierefreiheit | ✅ WCAG AA automatisch geprüft | 13, 17 |
| 11 | Alternativtexte | ✅ Bilder und Symbole beschriftet | – |
| 12 | Farbkontrast | ✅ alle Texte ≥ 4,5:1, hell und dunkel | 17 |
| 13 | Tastaturbedienbare Formulare | ✅ Züge per Tastatur („Sf3“, „e2e4“) | 17 |
| 14 | Klare Knopfbeschriftungen | ✅ Knöpfe beschriftet, aria-Labels vorhanden | – |
| 15 | Falsche Bewertungen entfernen | ✅ keine Bewertungen in der App; im Store später nur echte | 18 (neu) |
| 16 | Unbelegte Werbeaussagen | ✅ keine Aussagen wie „Nr. 1“ oder „bewiesen“ gefunden | 18 (neu) |
| 17 | Anbieterangaben | ❌ Impressum fehlt | 1 |
| 18 | Bildrechte | ✅ Gambi in der App selbst gezeichnet, App-Symbol aus ChatGPT (Nutzung erlaubt, Vergleich mit pngtree-Bild offen), Schachfiguren mit Lizenzhinweis | 3, 4 |
| 19 | Örtliche Gesetze | ⚠️ DSGVO, DDG, BFSG, BGB | 1–15 |
| 20 | Sonstige Risiken | ⚠️ GPL, Stimme, Kinder, Datenverlust | 3, 4, 6, 9 |

### 16. Hinweis an Eingabefeldern (aus dem Video, Punkt 6)
**Erledigt 12.12.2026 (A), ohne Link:** Hinweissatz an allen chess.com-Namensfeldern (Einstellungen, Analyse, Fragebogen) und am Ranglisten-Namen, per `aria-describedby` verknüpft. Der Link zur Datenschutzerklärung kommt, sobald es sie gibt (Punkt 2).
- **A ★ Kurzer Satz am Feld:** „Dein chess.com-Name wird nur an chess.com geschickt, um deine Partien zu laden“ bzw. „Dein Name ist für alle in der Rangliste sichtbar“, jeweils mit Link zur Datenschutzerklärung.
- **B Häkchen zum Bestätigen:** Vor der ersten Übertragung ausdrücklich bestätigen lassen. Das ist rechtlich stärker, aber ein Schritt mehr.

### 17. Kontrast und Tastatur (aus dem Video, Punkte 12–13)
**Erledigt 12.12.2026 (A):** Alle Texte ≥ 4,5:1 (eigene Schriftfarben für Grün, Rot, Blau, Messing). Züge per Tastatur über ein Eingabefeld unter dem Brett. axe-Prüfung (WCAG 2.1 AA) in den Browser-Tests, hell und dunkel, auf allen Hauptseiten und im Training. Offen: einmal mit VoiceOver auf dem iPhone durchspielen.
- **A ★ Automatisch messen:** Kontrastprüfung (axe) in die Browser-Tests aufnehmen und gefundene Farben anpassen. Einmal die App nur mit Tastatur und VoiceOver bedienen.
- **B Nur von Hand prüfen:** Gezielt die grauen Hinweistexte und den Zug-Eingabeweg ohne Maus prüfen. Das ist günstiger, wird aber nicht dauerhaft überwacht.

### 18. Ehrliche Werbung im Store (aus dem Video, Punkte 15–16)
**Vorbereitet 12.12.2026 (A):** Regeln und Entwurf der Store-Texte (mit nachgezählten Zahlen) in [app-store-angaben.md](app-store-angaben.md).
- **A ★ Regel für Store-Texte:** Nur belegbare Aussagen machen („über 3.500 Puzzles aus echten Partien“), keine gekauften Bewertungen, keine Aussagen wie „Nr. 1“ oder „Elo garantiert“.
- **B Texte gegenlesen lassen:** Store-Texte vor der Veröffentlichung zusammen mit der Datenschutzerklärung vom Anwalt prüfen lassen.

## Was du selbst klären musst
Vollständige, laufend ergänzte Liste: [was-tobias-tun-muss.md](was-tobias-tun-muss.md).
- Gewerbe anmelden (vor dem ersten Euro) und mit Steuerberater oder Finanzamt die Kleinunternehmerregelung klären.
- Den Plan bei ElevenLabs nachsehen (Punkt 4).
- Apple-Developer-Konto (99 € im Jahr) und Google-Play-Konto (25 € einmalig).
- Entscheiden, ob deine Wohnadresse ins Impressum darf (Punkt 1).

## Quellen
- [Heuking: Vibe Coding – Haftungsrisiken](https://www.heuking.de/en/news-events/newsletter-articles/detail/vibe-coding-legal-issues-and-liability-risks-of-ai-generated-software.html)
- [kukie.io: Vibe Coding und DSGVO](https://kukie.io/blog/vibe-coding-gdpr-compliance-gap) · [Checkliste vor dem Start](https://kukie.io/blog/vibe-coded-app-pre-launch-checklist)
- [securityscanner.dev: DSGVO-Verstöße](https://securityscanner.dev/blog/your-vibe-coded-app-is-probably-violating-gdpr)
- [Digital Zoom Studio: 6 rechtliche Fallen](https://digitalzoomstudio.net/2026/11/6-legal-traps-in-vibe-coded-apps-and-the-claude-prompt-that-fixes-them/)
- [Wiz: Sicherheitsrisiken in vibe-coded Apps](https://www.wiz.io/blog/common-security-risks-in-vibe-coded-apps?r44b=no) · [dev.to: 5 Supabase-Fehler](https://dev.to/jakub_inithouse/5-supabase-mistakes-we-catch-in-every-vibecoded-app-audit-at-inithouse-4bj8)
- [axonbuild: App-Store-Ablehnungen](https://axonbuild.com/blog/vibe-coded-app-rejected-app-store/) · [Foresight Mobile: Apple-Regeln Okt. 2026](https://foresightmobile.com/blog/apple-rejecting-vibe-coded-apps) · [heise](https://heise.de/-11282315)
- [eRecht24: Impressum in Apps](https://www.e-recht24.de/impressum/10176-app-impressum.html) · [App veröffentlichen: Rechtliches](https://www.e-recht24.de/datenschutz/13272-app-veroeffentlichen-rechtliches.html)
- [IT-Recht-Kanzlei: Verkaufen per App](https://www.it-recht-kanzlei.de/shopping-apps-recht.html) · [CMS: BFSG](https://cms.law/de/deu/publication/barrierefreiheitsstaerkungsgesetz-bfsg-rechtssicherheit-fuer-unternehmen)
- Eigenes Wissen, nicht neu geprüft: VLC-Entfernung aus dem App Store 2011 (GPL), Stockfish gegen ChessBase 2021, ElevenLabs-Bedingungen im kostenlosen Plan.
