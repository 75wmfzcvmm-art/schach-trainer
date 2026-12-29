import type { OpeningIdeas } from "./ideas";

/** Plan je Eröffnung (aus Sicht des Spielers) und Idee je häufiger Variante; Schlüssel = Lichess-Name. */

export const IDEAS: Record<string, OpeningIdeas> = {
  "italian-game-white": { plan: "Dein Läufer auf c4 zielt auf f7, den schwächsten Punkt neben dem schwarzen König. Sf3 greift e5 an, c3 bereitet d4 vor – so baust du ein breites Zentrum, sobald deine Figuren draußen sind.", variations: {
    "Italian Game: Anti-Fried Liver Defense": "Schwarz spielt früh …h6, damit dein Springer nicht nach g5 springen kann. Das kostet ein Tempo – nutze es mit d4 und schneller Rochade.",
    "Italian Game: Classical Variation, Giuoco Pianissimo": "Schwarz entwickelt vorsichtig und hält das Zentrum geschlossen. Gewinne Raum mit c3 und d4, ohne den Angriff auf f7 zu erzwingen.",
    "Italian Game: Two Knights Defense, Modern Bishop's Opening": "Schwarz greift mit …Sf6 dein e4 an und lässt f7 zunächst offen. Achte auf …d5 und sichere das Zentrum, bevor du mit Sg5 zugreifst.",
    "Italian Game: Classical Variation": "Schwarz entwickelt den Läufer nach c5 und zielt ebenfalls auf f2. Mit c3 und d4 öffnest du die Mitte, solange dein König sicher steht.",
    "Italian Game: Blackburne-Kostić Gambit": "Schwarz stellt mit 3…Sd4 eine Falle: Nach Sxe5? kommt …Dg5 mit Doppelangriff. Tausch lieber auf d4 und entwickle in Ruhe weiter.",
    "Italian Game: Classical Variation, with d5": "Schwarz stößt früh …d5 vor und öffnet das Zentrum. Reagiere auf den Angriff gegen c4 und e4, statt automatisch d4 zu spielen.",
    "Italian Game: Paris Defense": "Schwarz wählt eine seltene Entwicklung und gibt dir Raum im Zentrum. Entwickle S und L zügig und prüfe vor d4, ob e4 gedeckt ist.",
    "Italian Game: Two Knights Defense": "Schwarz greift e4 mit …Sf6 an und sucht Gegenspiel statt passiver Entwicklung. Decke e4 oder nutze Sg5 nur, wenn f7 wirklich taktisch verwundbar ist."
  } },
  "sicilian-defense-alapin-variation-white": { plan: "Mit c3 bereitest du d4 vor und baust ein breites Bauernzentrum auf. Sf3 und Ld3 gehören auf aktive Felder; dein Zentrum soll Raum geben und den schwarzen c-Bauern bremsen.", variations: {
    "Sicilian Defense: Alapin Variation": "Schwarz entwickelt meist …Sf6 oder …d5 und greift dein Zentrum an. Halte e4 gedeckt und öffne mit d4 nur, wenn du den Tausch gut beantworten kannst.",
    "Sicilian Defense: Alapin Variation, Barmen Defense, Central Exchange": "Schwarz tauscht früh im Zentrum und nimmt deiner Bauernkette Spannung. Entwickle zügig und nutze offene Linien, statt an einem geschlossenen Zentrum festzuhalten.",
    "Sicilian Defense: Alapin Variation, Smith-Morra Declined": "Schwarz lehnt das Bauernopfer ab und baut solide auf. Du hast Raum für d4; entwickle schnell, bevor Schwarz …d5 durchsetzt.",
    "Sicilian Defense: Alapin Variation, Barmen Defense": "Schwarz richtet sich gegen dein Zentrum und bereitet Gegenspiel vor. Stütze e4 und achte darauf, dass …d5 nicht mit Tempo kommt."
  } },
  "french-defense-advance-variation-white": { plan: "Dein Bauer e5 nimmt Raum und sperrt den Läufer c8 hinter e6 ein. Mit c3 und Sf3 hältst du d4, die Basis deiner Kette – genau dort greift Schwarz mit …c5 und …Db6 an.", variations: {
    "French Defense: Advance Variation": "Schwarz greift deine Kette mit …c5 an. Stütze d4 und entscheide, ob c3 hält oder c4 die schwarze Basis direkt angreift.",
    "French Defense: Advance Variation, Main Line": "Schwarz setzt mit …Sc6 und …Db6 alles gegen d4. Halte den Bauern mit c3, Sf3 und Le2 und gib ihn nicht ohne Grund her.",
    "French Defense: Advance Variation, Paulsen Attack": "Schwarz sucht mit …c5 und …Db6 Druck auf d4 und b2. Decke diese Punkte und spiele c3, bevor du am Königsflügel angreifst.",
    "French Defense: Advance Variation, Euwe Variation": "Schwarz wählt eine flexible Aufstellung statt sofortiger Vereinfachung. Halte d4 gedeckt und nutze deinen Raum für die Entwicklung zum Königsflügel."
  } },
  "caro-kann-defense-advance-variation-white": { plan: "Dein Bauer e5 nimmt Raum. Schwarz bringt den Läufer meist nach f5 und greift später mit …c5 deine Basis d4 an. Mit Sf3, Le2 und c3 hältst du die Kette zusammen.", variations: {
    "Caro-Kann Defense: Advance Variation": "Schwarz greift mit …c5 deine Bauernkette an. Stütze d4 und entwickle zügig, bevor du am Königsflügel vorstößt.",
    "Caro-Kann Defense: Advance Variation, Short Variation": "Du spielst ruhig Sf3, Le2 und kurze Rochade. Erst wenn alles steht, kommt c3 – dann hält d4 jeden Angriff mit …c5 aus.",
    "Caro-Kann Defense: Advance Variation, Botvinnik-Carls Defense": "Schwarz greift sofort mit …c5 an, statt den Läufer zu entwickeln. Nach dxc5 wird die Stellung offen – entwickle schnell, bevor Schwarz den Bauern zurückholt."
  } },
  "london-system-white": { plan: "d4, e3 und c3 bilden ein festes Dreieck. Der Läufer geht vor der Kette nach f4, damit er nicht eingesperrt wird; Ld3 und Sbd2 folgen, und gegen h7 entsteht später oft Angriff.", variations: {
    "Queen's Pawn Game: Accelerated London System": "Schwarz entwickelt flexibel und kann früh …c5 gegen d4 spielen. Halte d4 gedeckt und entwickle erst den Königsflügel, bevor du die Mitte öffnest."
  } },
  "queens-gambit-white": { plan: "Mit c4 greifst du d5 an und kämpfst um Raum im Zentrum. Sc3 und Lg5 oder f4 setzen Schwarz unter Druck; nach der Entwicklung ist e4 der typische Raumgewinn.", variations: {
    "Queen's Gambit Accepted: Normal Variation": "Schwarz nimmt auf c4, kann den Bauern aber kaum halten. Mit e3 und Lxc4 holst du ihn zurück und hast das freiere Zentrum.",
    "Queen's Gambit Declined: Marshall Defense": "Schwarz spielt früh …Sf6 und lässt d5 ungestützt. Mit cxd5 und später e4 vertreibst du den Springer und baust ein großes Zentrum.",
    "Queen's Gambit Declined: Queen's Knight Variation": "Du entwickelst früh Sc3 und erhöhst den Druck auf d5. Danach folgen Lg5 oder Lf4 und e3; erst wenn alles steht, denkst du an e4.",
    "Slav Defense: Modern Line": "Schwarz stützt d5 mit …c6 und hält den Läufer c8 frei. Entwickle mit Sc3 und Lg5 und plane e4, wenn deine Figuren bereit sind.",
    "Queen's Gambit Accepted: Rosenthal Variation": "Schwarz gibt den Bauern zurück oder sucht Entwicklung mit Tempo. Nutze deinen Raum im Zentrum und achte auf Gegenspiel gegen d4.",
    "Queen's Gambit Accepted: Slav Gambit": "Schwarz opfert Material für schnelle Entwicklung. Nimm nur, wenn du den König sicherst; sonst entwickle und halte das Zentrum.",
    "Slav Defense: Three Knights Variation": "Schwarz entwickelt beide Springer und hält d5 stabil. Bereite e4 mit Entwicklung vor und vermeide, den c-Bauern ohne Grund zu tauschen.",
    "Queen's Gambit Declined: Exchange Variation, Positional Variation": "Nach cxd5 exd5 ist die Struktur fest. Der typische Plan ist der Minoritätsangriff: b4 und b5 greifen c6 an und lassen Schwarz einen schwachen Bauern zurück.",
    "Queen's Gambit Declined: Exchange Variation": "Nach dem Tausch auf d5 erhältst du eine offene c-Linie. Entwickle Sc3 und Ld3 und richte den Angriff auf den Königsflügel.",
    "Semi-Slav Defense: Accelerated Move Order": "Schwarz spielt …c6 und …e6 und kann jederzeit …dxc4 nehmen. Halte e3 und Lxc4 bereit und vergiss die Entwicklung nicht.",
    "Queen's Gambit Accepted": "Schwarz nimmt den Bauern und lässt das Zentrum vorübergehend los. Entwickle schnell und bereite e4 vor, um Raum und den Bauern zurückzugewinnen.",
    "Queen's Gambit Accepted: Winawer Defense": "Schwarz versucht, den Bauern mit …a6 und …b5 zu halten. Öffne das Zentrum mit e4 und nutze die Zeit, die Schwarz am Damenflügel verliert.",
    "Queen's Gambit Declined: Ragozin Defense": "Schwarz entwickelt den Läufer nach b4 und bindet deinen Springer c3. Löse die Fesselung und sichere d4, bevor du e4 vorbereitest.",
    "Queen's Gambit Declined: Baltic Defense, Pseudo-Slav": "Schwarz bringt den Läufer früh nach f5, bevor er hinter e6 eingesperrt wird. Dafür ist b7 ungedeckt – Db3 prüft das sofort.",
    "Queen's Gambit Accepted: Normal Variation, Traditional System": "Schwarz nimmt auf c4 und entwickelt den Springer nach f6. Gewinne den Bauern mit e3 und Lxc4 zurück, ohne Entwicklungstempo zu verlieren.",
    "Queen's Gambit Accepted: Janowski-Larsen Variation": "Schwarz nimmt auf c4 und entwickelt danach ruhig. Mit e3 und Lxc4 holst du den Bauern zurück und hast das freiere Spiel.",
    "Tarrasch Defense: Two Knights Variation": "Schwarz löst die Spannung mit …c5 und kann einen isolierten d-Bauern bekommen. Blockiere ihn und nutze d4 als Vorposten.",
    "Semi-Slav Defense": "Schwarz stützt d5 mit …c6 und …e6. Entwickle die Springer und bereite e4 vor, bevor Schwarz selbst …c5 durchsetzt.",
    "Queen's Gambit Declined: Chigorin Defense": "Schwarz bringt den Springer nach c6 und gibt den Läufer c8 frei. Greife d5 mit Sc3 und Lg5 an und kontrolliere e4.",
    "Slav Defense": "Schwarz schützt d5 mit …c6 und entwickelt den Läufer aktiv. Entwickle schnell und bereite e4 vor, um das Zentrum zu öffnen.",
    "Tarrasch Defense": "Schwarz spielt …c5 und nimmt einen isolierten d-Bauern in Kauf – einen Bauern ohne Nachbarn. Blockiere das Feld davor, d4, und greife ihn mit Figuren an.",
    "Queen's Gambit Declined: Albin Countergambit": "Schwarz opfert einen Bauern für den Vorstoß …e5. Halte den Mehrbauern nur, wenn du die Entwicklung abschließt und den König sicherst."
  } },
  "scotch-game-white": { plan: "Mit d4 öffnest du die Mitte früh. Nach dem Tausch steht dein Springer stark auf d4, die Läufer kommen schnell heraus, und nach der Rochade gehören die Türme auf die offenen Linien.", variations: {
    "Scotch Game: Schmidt Variation": "Schwarz greift mit …Sf6 deinen Bauern e4 an. Tausche auf c6: Nach …bxc6 jagst du den Springer mit e5, nach …dxc6 tauschst du die Damen.",
    "Scotch Game: Lolli Variation": "Schwarz lässt ein scharfes Zentrum zu und kann mit …Dh4 Druck auf f2 machen. Sichere den König und entwickle, bevor du weitere Bauern nimmst.",
    "Ruy Lopez: Steinitz Defense": "Schwarz stützt e5 mit …d6 und nimmt eine enge Stellung in Kauf. Nutze den Raum mit d4 und halte den Druck auf e5.",
    "Scotch Game: Classical Variation": "Schwarz greift deinen Springer d4 mit …Lc5 an. Decke ihn mit Le3 oder tausche auf c6, dann entwickelst du weiter und rochierst.",
    "Scotch Game": "Schwarz kann auf d4 nehmen oder e5 mit …d6 halten. Nach dem Tausch nimmst du mit dem Springer zurück und bringst die Läufer schnell ins Spiel.",
    "Scotch Game: Mieses Variation": "Schwarz greift mit …Sf6 deinen Bauern e4 an. Nach Sxc6 bxc6 und e5 gewinnst du Raum und treibst den Springer weg."
  } },
  "vienna-game-white": { plan: "Sc3 stützt e4 und hält den Vorstoß f4 bereit. Lc4 zielt auf f7; nach der Entwicklung kannst du am Königsflügel Raum gewinnen und den schwarzen König angreifen.", variations: {
    "Vienna Game: Mieses Variation": "Schwarz greift e4 mit …Sf6 an. Decke den Bauern oder spiele f4 gut vorbereitet, damit dein Zentrum nicht auseinanderfällt.",
    "Bishop's Opening: Vienna Hybrid": "Schwarz spielt früh …Lc5 und zielt auf f2. Entwickle Sf3, rochiere und bereite f4 vor, wenn dein König sicher steht.",
    "Vienna Game": "Schwarz entwickelt flexibel und hält die Mitte beweglich. Stütze e4 mit Sc3 und entscheide nach …Sf6, ob f4 sicher ist.",
    "Vienna Game: Anderssen Defense": "Schwarz bringt den Läufer früh nach c5 und zielt auf f2. Entwickle Sf3, rochiere und bereite danach f4 vor.",
    "Vienna Game: Max Lange Defense": "Schwarz entwickelt zuerst den Damenspringer nach c6. Mit Lc4 oder f4 geht es weiter – f4 öffnet die f-Linie für Druck auf f7.",
    "Vienna Game: Stanley Variation, Meitner-Mieses Gambit": "Du gibst einen Bauern für schnelle Entwicklung und Angriffslinien. Bringe S und L ins Spiel und vermeide Damentausch, solange der Angriff läuft.",
    "Bishop's Opening: Vienna Hybrid, Hromádka Variation": "Schwarz entwickelt den Läufer aktiv und kann das Zentrum mit …d5 öffnen. Sichere e4 und rochiere, bevor du f4 spielst."
  } },
  "caro-kann-defense-black": { plan: "…c6 und …d5 bauen ein solides Zentrum, ohne den Läufer c8 einzusperren. Entwickle Sf6 und Lf5 oder g4; …c5 greift später d4 an.", variations: {
    "Caro-Kann Defense: Exchange Variation": "Weiß tauscht früh auf d5 und öffnet die Stellung. Entwickle zügig und nutze die c-Linie, bevor Weiß Ld3 und Rochade verbindet.",
    "Caro-Kann Defense": "Weiß baut meist d4 und e4 auf. Greife das Zentrum mit …d5 an und entwickle den Läufer c8 vor …e6.",
    "Caro-Kann Defense: Classical Variation": "Dein Läufer kommt nach f5, also vor …e6 heraus. Weiß jagt ihn mit Sg3 und h4 – zieh ihn dann nach g6 oder h7 zurück.",
    "Caro-Kann Defense: Hillbilly Attack": "Weiß stellt den Läufer früh nach c4. Mit …d5 greifst du ihn mit Tempo an und hast sofort das Zentrum.",
    "Caro-Kann Defense: Two Knights Attack, Mindeno Variation": "Gegen die zwei weißen Springer stellst du den Läufer nach g4 und fesselst den Springer f3. Nach h3 tauschst du oft auf f3 und baust mit …e6 solide auf.",
    "Caro-Kann Defense: Advance Variation": "Weiß sperrt die Mitte mit e5 und gewinnt Raum. Greife d4 mit …c5 an und entwickle den Läufer c8 über f5.",
    "Caro-Kann Defense: Advance Variation, Short Variation": "Weiß stützt e5 mit Sf3 und kann f4 spielen. Setze Druck auf d4 und öffne die c-Linie mit …c5.",
    "Caro-Kann Defense: Advance Variation, Bayonet Attack": "Weiß jagt deinen Läufer mit g4. Zieh ihn nach d7 oder e4 und greif dann sofort mit …c5 das Zentrum an."
  } },
  "slav-defense-black": { plan: "…c6 und …d5 halten das Zentrum stabil und lassen den Läufer c8 frei. Entwickle Sf6 und Lf5 oder g4; …c5 greift d4 an, sobald deine Figuren bereit sind.", variations: {
    "Slav Defense": "Weiß unterstützt c4 mit e3 oder Sf3. Entwickle den Läufer über f5 und setze d4 mit …c5 unter Druck.",
    "Semi-Slav Defense: Anti-Moscow Gambit": "Weiß lässt nach …h6 den Läufer auf h4 und erlaubt …dxc4. Der Bauer c4 ist ein Geschenk mit Haken – entwickle zuerst und sichere den König.",
    "Slav Defense: Exchange Variation": "Weiß tauscht auf d5, die Stellung wird symmetrisch. Bring den Läufer c8 nach f5, bevor du …e6 spielst, und besetze die offene c-Linie.",
    "Slav Defense: Modern Line": "Weiß entwickelt den Springer nach c3 und greift d5 an. Stütze das Zentrum und bereite …dxc4 oder …e5 vor.",
    "Semi-Slav Defense": "Weiß baut Druck auf d5 mit c4 und Sc3 auf. Halte das Zentrum zusammen und suche den Befreiungsschub …c5.",
    "Slav Defense: Quiet Variation, Schallopp Defense": "Weiß entwickelt ruhig und hält die Spannung im Zentrum. Entwickle den Läufer c8 aktiv und wähle den Moment für …c5.",
    "Semi-Slav Defense: Normal Variation": "Weiß entwickelt den Läufer nach g5 und erhöht den Druck auf d5. Bereite …dxc4 vor oder löse die Fesselung mit …Le7."
  } },
  "sicilian-defense-black": { plan: "…c5 kämpft um d4, ohne das Spiegelzentrum mit …e5. Das Ungleichgewicht gibt dir Gegenspiel: Entwickle zügig und greif die weiße Mitte mit …d5 oder …d6 und …Sf6 an.", variations: {
    "Sicilian Defense: Closed, Anti-Sveshnikov Variation": "Mit …e5 bekommst du das Feld d4 unter Kontrolle. Danach stützt du e5 mit …d6 und entwickelst in Ruhe.",
    "Sicilian Defense: Closed, Traditional": "Weiß bringt den Läufer früh heraus. Gegen Lc4 stellst du den Bauern nach e6, gegen Lb5 springst du mit …Sd4 vor.",
    "Sicilian Defense: Modern Variations": "Weiß entwickelt den Springer nach f3 und stützt d4. Entwickle zügig und suche …d5, bevor Weiß das Zentrum festigt.",
    "Sicilian Defense: Bowdler Attack": "Weiß bringt den Läufer früh nach c4 und zielt auf f7. Spiele …e6 oder …e5, entwickle Sf6 und achte auf Sg5.",
    "Sicilian Defense: Delayed Alapin Variation, with d6": "Weiß spielt c3 und bereitet d4 vor. Setze d4 unter Druck und prüfe, ob …Sf6 den Bauern e4 angreifen kann.",
    "Sicilian Defense: Alapin Variation": "Weiß stützt d4 mit c3 statt Sc3. Greife das Zentrum mit …Sf6 oder …d5 an und entwickle, bevor Weiß Raum gewinnt.",
    "Sicilian Defense: Smith-Morra Gambit": "Weiß opfert einen Bauern für schnelle Entwicklung und offene Linien. Du darfst ihn nehmen, musst aber zügig entwickeln und den König in Sicherheit bringen."
  } },
  "french-defense-black": { plan: "…e6 und …d5 errichten ein festes Zentrum. Der Läufer c8 ist zunächst eingesperrt, darum befreie ihn mit …b6 oder …Ld7; …c5 greift d4 an.", variations: {
    "French Defense: Exchange Variation": "Weiß tauscht auf d5 und öffnet die Stellung. Entwickle den Läufer c8 aktiv und nutze die offene c-Linie für Gegenspiel.",
    "French Defense: Advance Variation, Euwe Variation": "Weiß sperrt die Mitte mit e5 und gewinnt Raum. Greife d4 mit …c5 an und entwickle den Läufer c8 über d7 oder b7.",
    "French Defense: Knight Variation": "Weiß entwickelt Sc3 und kann den Springer fesseln. Setze d4 mit …c5 unter Druck und achte auf den e5-Vorstoß.",
    "French Defense: Steinitz Attack": "Weiß stützt e5 mit f4 und bereitet Königsflügelspiel vor. Öffne die Mitte mit …c5, bevor Weiß den Angriff verstärkt.",
    "French Defense: Advance Variation, Nimzowitsch System": "Weiß entwickelt Sf3 und hält e5 fest. Greife mit …c5 d4 an und nutze den Raum am Damenflügel für Gegenspiel.",
    "French Defense": "Weiß baut meist d4 und e4 auf. Greife mit …d5 an und bereite …c5 vor, damit der Läufer c8 einen Weg bekommt.",
    "French Defense: Two Knights Variation": "Weiß entwickelt beide Springer und kann e5 spielen. Greife d4 mit …c5 an und löse die Spannung nicht ohne Grund.",
    "French Defense: Winawer Variation, Fingerslip Variation": "Weiß erlaubt die Fesselung Sc3 durch …Lb4 und kann mit a3 fragen. Tausche nur, wenn du damit d4 weiter unter Druck setzt.",
    "French Defense: Advance Variation": "Weiß schiebt e5 vor und sperrt deinen Läufer ein. Spiele …c5 gegen d4 und suche Raum am Damenflügel."
  } },
  "scandinavian-defense-black": { plan: "…d5 fordert e4 sofort heraus. Nach dem Tausch zieht die Dame nach a5 oder d6, während Sf6 und Lf5 entwickelt werden; so greifst du e4 an und gewinnst Entwicklungstempo.", variations: {
    "Scandinavian Defense: Main Line": "Weiß entwickelt mit Sc3 und greift die Dame an. Ziehe sie sicher nach a5 oder d6 und entwickle weiter, statt früh erneut Bauern zu schlagen.",
    "Scandinavian Defense": "Weiß kann die Dame mit Sc3 verfolgen. Entwickle mit …Sf6 und …Lf5, damit jeder Damenzug eine Figur ins Spiel bringt.",
    "Scandinavian Defense: Mieses-Kotrč Variation": "Weiß entwickelt Sf3 und baut Druck auf d4 auf. Entwickle den Läufer aktiv und halte die Dame aus Tempoangriffen heraus.",
    "Zukertort Opening: Tennison Gambit": "Weiß opfert e4 für schnellen Angriff und Entwicklung. Nimm den Bauern nur, wenn du …d5 und …Sf6 sicher spielen kannst.",
    "Scandinavian Defense: Main Line, Mieses Variation": "Weiß entwickelt den Springer nach f3 und kann e5 vorbereiten. Sichere die Dame und greife das Zentrum mit …c5 an, bevor Weiß Raum gewinnt."
  } },
  "italian-game-black": { plan: "…e5 und …Sc6 halten das Zentrum, während Sf6 und Lc5 Druck auf e4 und f2 bringen. …d5 ist dein Befreiungsschub; rochiere rechtzeitig, damit die offene Mitte deinem König nicht schadet.", variations: {
    "Italian Game: Giuoco Pianissimo, Normal": "Weiß baut ruhig mit c3 und d3 auf. Bereite …d5 vor und nutze …a6 und …La7, falls der Läufer c4 Druck macht.",
    "Italian Game: Giuoco Piano": "Weiß spielt c3 und bereitet d4 vor. Halte e5 gedeckt und suche …d5, bevor Weiß das Zentrum öffnet.",
    "Italian Game: Classical Variation, Albin Gambit": "Weiß kann einen Bauern für Entwicklung und Angriff geben. Entwickle die Figuren und sichere f7, statt Material ohne Prüfung festzuhalten.",
    "Italian Game: Rosentreter Gambit": "Weiß opfert einen Bauern für offene Linien und Angriff. Tausche Angreifer und rochiere, bevor du nach Material greifst.",
    "Italian Game: Classical Variation, Greco Gambit, Traditional Line": "Weiß greift mit d4 und Sg5 an. Decke f7 und öffne das Zentrum nur, wenn dein König nicht in der Mitte bleibt.",
    "Italian Game: Classical Variation, Greco Gambit, Modern Line": "Weiß setzt den Springer auf g5 und zielt auf f7. Spiele …d5 im richtigen Moment und verhindere taktische Schläge auf f7.",
    "Italian Game: Evans Gambit, Main Line": "Weiß opfert den b-Bauern für Tempo und ein starkes Zentrum. Nimm nicht weitere Bauern; entwickle und suche …d5.",
    "Italian Game: Giuoco Piano, Greco's Attack": "Weiß richtet Läufer und Dame gegen f7. Verteidige den Punkt und rochiere, bevor du das Zentrum öffnest.",
    "Italian Game: Evans Gambit, Tartakower Attack": "Weiß opfert den b-Bauern und entwickelt mit Angriff. Gib Material nicht zurück, ohne Entwicklung zu gewinnen, und sichere den König.",
    "Italian Game: Classical Variation, Greco Gambit, Main Line": "Weiß sucht mit Lc4 und Sg5 direkten Druck auf f7. Decke den Punkt und prüfe …d5, um die weißen Figuren zu vertreiben.",
    "Italian Game: Deutz Gambit": "Weiß gibt einen Bauern für schnelle Entwicklung. Spiele solide …d5 und nimm dir Zeit, bevor du Material festhältst.",
    "Italian Game: Giuoco Pianissimo, Canal Variation": "Weiß fesselt mit Lg5 deinen Springer f6. Antworte mit …h6 und frage den Läufer, statt die Fesselung lange zu dulden.",
    "Four Knights Game: Italian Variation": "Weiß entwickelt drei Springer und hält e4 stabil. Bereite …d5 vor und tausche nicht, wenn du damit dem weißen Zentrum hilfst.",
    "Italian Game: Classical Variation, Giuoco Pianissimo": "Weiß spielt d3 und hält die Mitte geschlossen. Rochiere, stell den Läufer mit …a6 und …La7 in Sicherheit und bereite …d5 vor.",
    "Italian Game: Giuoco Pianissimo, Italian Four Knights Variation": "Weiß entwickelt alle Springer und kann d4 vorbereiten. Halte e5 gedeckt und öffne mit …d5, sobald deine Figuren bereit sind.",
    "Italian Game: Giuoco Pianissimo": "Weiß baut langsam auf und gibt dir Zeit für …d5. Entwickle vollständig und nutze den Befreiungsschub, bevor Weiß den Raumvorteil festigt."
  } },
  "queens-gambit-declined-black": { plan: "…d5 und …e6 halten das Zentrum, während …Sf6 und …Le7 den König sichern. Der Läufer c8 braucht …b6 oder …Ld7; …c5 greift d4 an und befreit deine Stellung.", variations: {
    "Queen's Gambit Declined: Traditional Variation": "Weiß fesselt deinen Springer mit Lg5. Löse die Fesselung mit …Le7 und rochiere.",
    "Queen's Gambit Declined": "Weiß entwickelt Sc3 und Lg5 oder f4. Halte d5 gedeckt und suche …c5, bevor Weiß e4 durchsetzt.",
    "Queen's Gambit Declined: Three Knights Variation": "Weiß entwickelt den Springer nach f3 und erhöht den Druck auf d5. Entwickle den Läufer c8 und bereite …c5 vor.",
    "Queen's Gambit Declined: Tartakower Defense": "Weiß entwickelt ruhig und lässt dir Raum, den Läufer c8 über b7 zu entwickeln. Spiele …c5 gegen d4, sobald die Figuren bereit sind.",
    "Queen's Gambit Declined: Harrwitz Attack, Two Knights Defense": "Weiß stellt den Läufer nach f4 statt g5. Spiele …c5 oder …dxc4 und entwickle den Läufer c8, bevor er hinter e6 eingesperrt bleibt.",
    "Queen's Gambit Declined: Normal Defense": "Weiß baut mit Sc3 und Lg5 Druck auf. Entwickle den Läufer c8 und verhindere, dass Weiß e4 ohne Gegenwehr spielt.",
    "Queen's Gambit Declined: Exchange Variation": "Weiß tauscht auf d5 – jetzt ist dein Läufer c8 frei. Entwickle ihn nach f5 oder g4 und rechne mit dem Minoritätsangriff b4-b5."
  } },
  "kings-indian-defense-black": { plan: "…g6 und …Lg7 lassen Weiß das Zentrum zunächst besetzen. Rochiere kurz und spiele dann …e5 oder …c5; der Läufer g7 zielt auf d4 und trägt den Gegenangriff am Königsflügel.", variations: {
    "King's Indian Defense: Accelerated Averbakh Variation": "Weiß bringt den Läufer früh nach g5. Rochiere zuerst, dann greifst du die Mitte mit …c5 oder den Läufer mit …h6 an.",
    "King's Indian Defense": "Weiß besetzt das Zentrum mit d4 und c4. Spiele …e5 oder …c5 zum richtigen Zeitpunkt und nutze den Läufer g7 gegen d4.",
    "King's Indian Defense: Normal Variation, Rare Defenses": "Weiß wählt einen ungewöhnlichen Aufbau und hält das Zentrum flexibel. Entwickle normal, rochiere und bereite …e5 vor.",
    "King's Indian Defense: Normal Variation": "Weiß entwickelt Sf3 und Le2 und stützt d4. Bereite …e5 vor und starte den Königsflügelangriff, solange das Zentrum geschlossen ist.",
    "King's Indian Defense: Zinnowitz Variation": "Weiß verzichtet auf den üblichen Aufbau und kann früh f3 spielen. Nutze die Zeit zur Rochade und öffne mit …e5 die Mitte.",
    "King's Indian Defense: Four Pawns Attack": "Weiß schiebt f4 und nimmt viel Raum, lässt aber den König etwas offen. Greife das Zentrum sofort mit …c5 oder …e5 an.",
    "King's Indian Defense: Petrosian Variation, Stein Defense": "Weiß hat mit d5 die Mitte geschlossen und fesselt mit Lg5. Löse die Fesselung mit …h6 und bereite dein Gegenspiel mit …f5 vor."
  } }
};
