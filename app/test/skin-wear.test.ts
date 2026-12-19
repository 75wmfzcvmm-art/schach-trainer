import { expect, test } from "vitest";
import { assignSkins } from "../src/ui/skins/wear";
import { parseFen, reconcile, type Man } from "../src/ui/components/boardModel";
import type { SkinId } from "../src/ui/skins/art";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const at = (men: Man[], sq: string) => men.find(m => m.square === sq)!;

test("Startstellung, Weiß: genau die gewünschten Figuren bekommen Skins", () => {
  const men = parseFen(START);
  const worn = { e2: "pawn-knappe", g1: "knight-einhorn", f1: "bishop-zauberer", d1: "queen-zauberin" };
  const out = assignSkins(men, { side: "white", worn });
  expect(out.size).toBe(4);
  expect(out.get(at(men, "e2").id)).toBe("pawn-knappe");
  expect(out.get(at(men, "g1").id)).toBe("knight-einhorn");
  expect(out.get(at(men, "f1").id)).toBe("bishop-zauberer");
  expect(out.get(at(men, "d1").id)).toBe("queen-zauberin");
});

test("Schwarz: Platz wird gespiegelt (e2 → e7)", () => {
  const men = parseFen(START);
  const out = assignSkins(men, { side: "black", worn: { e2: "pawn-pirat" } });
  expect([...out.keys()]).toEqual([at(men, "e7").id]);
  expect(at(men, "e7").color).toBe("black");
  expect(out.get(at(men, "e7").id)).toBe("pawn-pirat");
});

test("Läufer bleibt auf seiner Feldfarbe", () => {
  const men = parseFen("rnbqkbnr/pppppppp/8/8/2B5/8/PPPPPPPP/RNBQK1NR w KQkq - 0 1");
  const out = assignSkins(men, { side: "white", worn: { f1: "bishop-biene" } });
  expect(out.size).toBe(1);
  expect(out.get(at(men, "c4").id)).toBe("bishop-biene");
  expect(out.has(at(men, "c1").id)).toBe(false);
});

test("Beständigkeit: nach einem Zug trägt dieselbe Figuren-Kennung den Skin", () => {
  const old = parseFen(START);
  const skins = { side: "white" as const, worn: { g1: "knight-einhorn", b1: "knight-ritterross" } };
  const first = assignSkins(old, skins);
  const einhornId = at(old, "g1").id;
  expect(first.get(einhornId)).toBe("knight-einhorn");

  const next = reconcile(old, parseFen("rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1"));
  expect(at(next, "f3").id).toBe(einhornId);
  const second = assignSkins(next, skins, first);
  expect(second.get(einhornId)).toBe("knight-einhorn");
  expect(second.get(at(next, "b1").id)).toBe("knight-ritterross");
  expect(second.size).toBe(2);
});

test("ohne skins leere Map; fremde Farbe bekommt nie einen Skin", () => {
  const men = parseFen(START);
  expect(assignSkins(men, undefined).size).toBe(0);
  const out = assignSkins(men, { side: "white", worn: { e2: "pawn-koch", d1: "queen-meer" } });
  for (const id of out.keys()) expect(men.find(m => m.id === id)!.color).toBe("white");
  const prev = new Map<number, SkinId>([[at(men, "e7").id, "pawn-koch" as SkinId]]);
  const out2 = assignSkins(men, { side: "white", worn: { e2: "pawn-koch" } }, prev);
  expect(out2.has(at(men, "e7").id)).toBe(false);
  expect(out2.get(at(men, "e2").id)).toBe("pawn-koch");
});

test("geschlagene Figur: ihr Skin springt nicht auf eine andere Figur", () => {
  const old = parseFen(START);
  const skins = { side: "white" as const, worn: { e2: "pawn-knappe" } };
  const first = assignSkins(old, skins);
  // Der e-Bauer ist weg (geschlagen), d2 steht noch daneben
  const next = reconcile(old, parseFen("rnbqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1"));
  const second = assignSkins(next, skins, first, old.map(m => m.id));
  const shown = (m: Map<number, string>) => next.filter(n => m.has(n.id));
  expect(shown(second)).toHaveLength(0);
  // auch beim nächsten Neuzeichnen nicht
  expect(shown(assignSkins(next, skins, second, next.map(m => m.id)))).toHaveLength(0);
});

test("neue Stellung ohne bekannte Figuren: Skins werden neu verteilt", () => {
  const skins = { side: "white" as const, worn: { e2: "pawn-knappe" } };
  const first = assignSkins(parseFen(START), skins);
  const fresh = parseFen(START).map(m => ({ ...m, id: m.id + 1000 }));
  expect(assignSkins(fresh, skins, first, parseFen(START).map(m => m.id)).get(at(fresh, "e2").id)).toBe("pawn-knappe");
});

test("nächste Karte (Figuren kommen zurück): der Skin ist wieder da", () => {
  const old = parseFen(START);
  const skins = { side: "white" as const, worn: { e2: "pawn-knappe" } };
  const first = assignSkins(old, skins);
  const after = reconcile(old, parseFen("rnbqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1"));
  const lost = assignSkins(after, skins, first, old.map(m => m.id));
  const back = reconcile(after, parseFen(START));
  const again = assignSkins(back, skins, lost, after.map(m => m.id));
  expect(again.get(at(back, "e2").id)).toBe("pawn-knappe");
});
