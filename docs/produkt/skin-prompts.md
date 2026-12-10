# Prompts für die Figuren-Skins

Stil wie die Beispiel-Krone: glänzende Cartoon-Spielgrafik, kräftige Farben, Gold mit Edelsteinen, dunkle Kontur.

## So gehst du vor

- Jeder Prompt besteht aus dem **Stil-Block**, dann der **Figur** und am Ende dem **Farb-Zusatz**.
- Erstelle jede Figur **zweimal**, einmal mit dem Zusatz für Weiß und einmal mit dem für Schwarz.
- **Format:** quadratisch 1024 × 1024, PNG mit durchsichtigem Hintergrund. Wenn das nicht geht, ist reines Weiß auch in Ordnung, den Hintergrund entferne ich dann.
- **Dateiname:** `<id>-white.png` bzw. `<id>-black.png`, zum Beispiel `pawn-h-feuerwehrmann-white.png`.
- **Wichtig:** Auf dem Brett ist die Figur nur etwa 40 Pixel groß. Deshalb muss man die Schachfigur (Bauer, Turm …) an ihrem Umriss sofort erkennen, und das Kostüm muss groß und klar sein, nicht kleinteilig.

## Stil-Block (vor jeden Prompt)

```
A single chess piece as a collectible game skin, glossy cartoon mobile-game illustration style, rich saturated colors, polished gold details with small gemstones, thick dark outline, soft highlights, front view, centered, the piece fills about 85% of the image height, the classic chess piece silhouette stays clearly recognizable, readable even when shown very small, no text, no letters, no ground, no cast shadow, isolated on a transparent background, square image.
```

## Farb-Zusatz (ans Ende)

- **Weiß:** `The chess piece itself is made of glossy ivory-white porcelain.`
- **Schwarz:** `The chess piece itself is made of glossy black lacquer with subtle dark-grey highlights; the costume keeps its own bright colors.`

## Figuren

| ID | Figur | Prompt (Mitte) |
|---|---|---|
| `king-echter-koenig` | König – Echter König | `The KING chess piece wearing a magnificent royal gold crown with pearls, a red velvet cap, a large ruby and blue sapphires, a small gold cross on top, and a short red ermine-trimmed royal cape around its body.` |
| `king-weihnachtsmann` | König – Weihnachtsmann (Spezial) | `The KING chess piece dressed as Santa Claus: a red Santa hat with white fur trim and a white pompom replacing the cross, a big fluffy white beard on the front, a black belt with a gold buckle around the middle.` |
| `queen-zauberin` | Dame – Zauberin | `The QUEEN chess piece as a sorceress: a tall purple pointed witch hat with golden stars sitting on her crown, a flowing purple cape with star pattern, holding a golden magic wand with a glowing star tip.` |
| `rook-a-burgturm` | a-Turm – Burgturm | `The ROOK chess piece as a fairy-tale castle tower: a red conical tiled roof on top with a small blue pennant flag, an arched wooden door, small windows and stone-brick texture on the body.` |
| `rook-h-leuchtturm` | h-Turm – Leuchtturm | `The ROOK chess piece as a lighthouse: red and white horizontal stripes on the body, a glass lantern room with a glowing yellow light and visible light beams on top, a small red dome roof.` |
| `knight-b-ritter` | b-Springer – Ritter | `The KNIGHT chess piece (horse head) as a medieval knight's horse: a polished steel helmet with a visor slit covering the head, a red feather plume on top, a blue-and-gold caparison cloth on the neck.` |
| `knight-g-einhorn` | g-Springer – Einhorn | `The KNIGHT chess piece (horse head) as a unicorn: a spiral golden horn on the forehead, a flowing rainbow mane in pink, purple and light blue, sparkling eyes, tiny stars around it.` |
| `bishop-c-zauberer` | c-Läufer – Zauberer | `The BISHOP chess piece as a wise old wizard: a tall blue pointed wizard hat with golden stars and moon, a long white beard on the front, a blue robe collar, a small wooden staff at its side.` |
| `bishop-f-astronaut` | f-Läufer – Astronaut | `The BISHOP chess piece as an astronaut: a round transparent glass space helmet over the top, a white spacesuit collar with an orange stripe, a small antenna with a red light, a tiny flag patch on the chest.` |
| `pawn-a-pirat` | a-Bauer – Pirat | `The PAWN chess piece as a pirate: a black tricorn hat with a white skull and gold trim, a black eye patch, a red-and-white striped shirt on the body, a small gold earring.` |
| `pawn-b-koch` | b-Bauer – Koch | `The PAWN chess piece as a chef: a tall white puffy chef's toque, a white double-breasted chef jacket with a red neckerchief, holding a small wooden spoon.` |
| `pawn-c-detektiv` | c-Bauer – Detektiv | `The PAWN chess piece as a classic detective: a brown checkered deerstalker cap, a brown cape-coat, holding a large magnifying glass in front.` |
| `pawn-d-fussballer` | d-Bauer – Fußballer | `The PAWN chess piece as a football (soccer) player: a blue jersey with a white stripe, a white headband, a black-and-white football at its base.` |
| `pawn-e-knappe` | e-Bauer – Knappe | `The PAWN chess piece as a young squire: a simple round steel helmet, a small blue shield with a gold cross held at its side, a brown leather tunic.` |
| `pawn-f-italiener` | f-Bauer – Italiener | `The PAWN chess piece as a cheerful Italian: a straw boater hat with a red band, a curly black moustache, a green-white-red striped scarf around the neck, holding a small pizza slice.` |
| `pawn-g-musiker` | g-Bauer – Musiker | `The PAWN chess piece as a rock musician: big red headphones, sunglasses, holding an orange electric guitar across the body.` |
| `pawn-h-feuerwehrmann` | h-Bauer – Feuerwehrmann | `The PAWN chess piece as a firefighter: a red firefighter helmet with a golden badge on the front, a dark firefighter jacket with yellow reflective stripes.` |

## Beispiel, komplett zusammengesetzt (h-Bauer, Weiß)

```
A single chess piece as a collectible game skin, glossy cartoon mobile-game illustration style, rich saturated colors, polished gold details with small gemstones, thick dark outline, soft highlights, front view, centered, the piece fills about 85% of the image height, the classic chess piece silhouette stays clearly recognizable, readable even when shown very small, no text, no letters, no ground, no cast shadow, isolated on a transparent background, square image. The PAWN chess piece as a firefighter: a red firefighter helmet with a golden badge on the front, a dark firefighter jacket with yellow reflective stripes. The chess piece itself is made of glossy ivory-white porcelain.
```

## Danach

Leg die Bilder in einen Ordner, zum Beispiel `~/Downloads/skins`, und sag mir Bescheid. Ich mache dann Folgendes:

- Den Hintergrund entfernen, falls nötig.
- Die Bilder für das Handy verkleinern (256 px, WebP).
- Sie in die App einbauen.

Wo ein Bild fehlt, bleibt die jetzige gezeichnete Fassung, deshalb kannst du die Figuren auch nach und nach liefern.
