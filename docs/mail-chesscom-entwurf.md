# Entwurf: Mail an chess.com (Nutzung der Published-Data-API)

**An:** legal@chess.com
**Von:** deine Yahoo-Adresse (support@zugzy.app kann nur empfangen, nicht senden)
**Betreff:** Permission request: use of the Published-Data API in the chess training app "Zugzy"

Hinweis: Englisch, weil chess.com in den USA sitzt. Vor dem Abschicken die Stellen in [eckigen Klammern] ausfüllen.

---

Hello Chess.com team,

I am an independent developer from Germany building "Zugzy" (https://zugzy.app), a chess opening trainer for the web and, soon, iOS. I would like to make sure our use of your Published-Data API is fine with you, including once the app becomes a paid product.

How Zugzy uses the API today:

- A user can optionally type in their own Chess.com username. The app then requests only that player's public data: their rapid rating (`/pub/player/{username}/stats`) and their recent public games (monthly archives).
- Requests are made directly from the user's device, one after another (never in parallel), and only when the user asks for it. Archives of completed months are cached on the device so they are not downloaded again; only the current month is refreshed.
- The games are analysed on the device with an open-source engine. We do not store, republish or sell Chess.com data, and we do not run a server that collects it.
- We do not copy Chess.com features or design. Move ratings use our own categories and the openly documented Lichess accuracy formula; we do not show Chess.com's accuracy values.
- The app states clearly: "Zugzy is not affiliated with Chess.com" and names Chess.com as a trademark of Chess.com, LLC.
- In the iOS version we will send a User-Agent with contact details ([support@zugzy.app]); browsers do not allow setting it in the web version.

Planned feature: weekly report (not released yet)

We would like to show users whether their training helps in their real games. The app would compare the user's own recent public games with the openings they have learned in Zugzy, for example: "In the Italian Game you now stay on your learned line for 7 moves on average instead of 4" or "This trap came up in one of your games".

- The report would be off by default. The user switches it on and can switch it off at any time.
- Once it is on, the app would check for new games by itself about once a week, so these requests would no longer be triggered by the user each time. Each check would be a few requests, one after another, using the same cache as today.
- It would only use the username the user has entered, and the comparison would run on the user's device.

Questions:

1. Is this use acceptable to you for a commercial app (one-time purchase or subscription in the App Store)?
2. Is the planned weekly report, with automatic requests about once a week per user who has switched it on, also acceptable to you?
3. Is there anything you would like us to change, for example in how we name or link to Chess.com?

Thank you very much for your time.

Best regards,
[Tobias Nachname]
Zugzy – https://zugzy.app
[support@zugzy.app]

---

Vor dem Abschicken: Der Wochenbericht ist geplant, aber noch nicht gebaut. Was die Mail dazu zusagt, muss die Funktion später einhalten: standardmäßig aus, abschaltbar, etwa eine Prüfung pro Woche, Abfragen nacheinander, Auswertung auf dem Gerät, nur der eingetragene Name.

Was danach tun:
- Den Wochenbericht möglichst erst nach der Antwort auf Frage 2 veröffentlichen.
- Antwort in `docs/rechtliches-todo.md` unter Punkt 12 vermerken (Datum, Wortlaut kurz).
- Kommt keine Antwort, ist das kein Verbot – die Hilfeseite von chess.com erlaubt die Nutzung unter diesen Bedingungen. Die Mail ist nur zusätzliche Absicherung.
