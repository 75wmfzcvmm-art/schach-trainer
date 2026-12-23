import { beforeEach, expect, test } from "vitest";
import {
  PLATZ, SKINS, ablegen, anlegen, buy, emptySkins, loadSkins, mergeSkins, platzName, takeOff, wear, type SkinState,
} from "../src/core/skins";
import { leer, loadBlitze } from "../src/core/blitze";
import { getMeta, putMeta, resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

const setGuthaben = (guthaben: number, gesamt = guthaben) => putMeta("blitze", { ...leer(), guthaben, gesamt });
const state = (owned: string[], worn: Record<string, string> = {}): SkinState => ({ owned, worn });

test("Preise wie im Entwurf", () => {
  const preis = (id: string) => SKINS.find(s => s.id === id)!.price;
  expect(preis("pawn-knappe")).toBe(400);
  for (const s of SKINS.filter(s => s.role === "pawn" && s.id !== "pawn-knappe")) expect(s.price).toBe(1000);
  for (const s of SKINS.filter(s => ["knight", "bishop", "rook"].includes(s.role))) expect(s.price).toBe(2500);
  for (const s of SKINS.filter(s => s.role === "queen")) expect(s.price).toBe(7000);
  for (const s of SKINS.filter(s => s.role === "king")) expect(s.price).toBe(11000);
  expect(SKINS).toHaveLength(47);
  expect(SKINS.reduce((a, s) => a + s.price, 0)).toBe(199900);
});

test("Plätze: 16 Felder mit richtigen Rollen und Namen", () => {
  expect(Object.keys(PLATZ).sort()).toEqual(
    [..."abcdefgh"].flatMap(f => [`${f}1`, `${f}2`]).sort());
  for (const f of "abcdefgh") expect(PLATZ[`${f}2`]).toBe("pawn");
  expect(["a1", "b1", "c1", "d1", "e1", "f1", "g1", "h1"].map(p => PLATZ[p]))
    .toEqual(["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"]);
  expect(platzName("e2")).toBe("e-Bauer");
  expect(platzName("d1")).toBe("Dame");
  expect(platzName("e1")).toBe("König");
  expect(platzName("g1")).toBe("g-Springer");
  expect(platzName("a1")).toBe("a-Turm");
  expect(platzName("c1")).toBe("c-Läufer");
});

test("buy ohne genug Guthaben: null, Guthaben unverändert", async () => {
  await setGuthaben(999, 5000);
  expect(await buy("e2", "pawn-koch")).toBeNull();
  const b = await loadBlitze();
  expect(b.guthaben).toBe(999);
  expect(b.gesamt).toBe(5000);
  expect(await loadSkins()).toEqual(emptySkins());
});

test("buy mit genug Guthaben: zahlt, behält gesamt, besitzt und legt an", async () => {
  await setGuthaben(3000, 4000);
  const s = await buy("g1", "knight-einhorn");
  expect(s).not.toBeNull();
  expect(s!.owned).toEqual(["knight-einhorn"]);
  expect(s!.worn).toEqual({ g1: "knight-einhorn" });
  const b = await loadBlitze();
  expect(b.guthaben).toBe(500);
  expect(b.gesamt).toBe(4000);
  expect(await loadSkins()).toEqual(s);
});

test("zweiter Kauf desselben Skins: null und kein weiteres Abbuchen", async () => {
  await setGuthaben(2000);
  expect(await buy("e2", "pawn-pirat")).not.toBeNull();
  expect(await buy("d2", "pawn-pirat")).toBeNull();
  expect((await loadBlitze()).guthaben).toBe(1000);
});

test("falsche Rolle: null, nichts abgebucht", async () => {
  await setGuthaben(5000);
  expect(await buy("d1", "pawn-koch")).toBeNull();
  expect(await buy("e2", "nicht-da")).toBeNull();
  expect((await loadBlitze()).guthaben).toBe(5000);
  expect((await loadSkins()).owned).toEqual([]);
});

test("anlegen: Skin wechselt die Figur, nie zweimal angelegt", () => {
  let s = anlegen(state(["pawn-koch"]), "e2", "pawn-koch");
  expect(s.worn).toEqual({ e2: "pawn-koch" });
  s = anlegen(s, "d2", "pawn-koch");
  expect(s.worn).toEqual({ d2: "pawn-koch" });
  // anderer Skin auf demselben Platz ersetzt den alten
  s = anlegen({ ...s, owned: ["pawn-koch", "pawn-pirat"] }, "d2", "pawn-pirat");
  expect(s.worn).toEqual({ d2: "pawn-pirat" });
  expect(Object.values(s.worn).filter(v => v === "pawn-koch")).toHaveLength(0);
});

test("anlegen: nicht gekaufte Skins und falsche Plätze werden abgelehnt", () => {
  const s = state(["pawn-koch"]);
  expect(anlegen(s, "e2", "pawn-pirat")).toBe(s);
  expect(anlegen(s, "d1", "pawn-koch")).toBe(s);
  expect(anlegen(s, "e2", "unbekannt")).toBe(s);
});

test("ablegen entfernt nur diesen Platz", () => {
  const s = state(["pawn-koch", "pawn-pirat"], { e2: "pawn-koch", d2: "pawn-pirat" });
  const t = ablegen(s, "e2");
  expect(t.worn).toEqual({ d2: "pawn-pirat" });
  expect(t.owned).toEqual(s.owned);
  expect(s.worn).toEqual({ e2: "pawn-koch", d2: "pawn-pirat" });
  expect(ablegen(s, "a2").worn).toEqual(s.worn);
});

test("wear und takeOff speichern", async () => {
  await putMeta("skins", state(["bishop-biene"]));
  expect((await wear("c1", "bishop-biene")).worn).toEqual({ c1: "bishop-biene" });
  expect((await loadSkins()).worn).toEqual({ c1: "bishop-biene" });
  expect(await getMeta("skins")).toEqual(state(["bishop-biene"], { c1: "bishop-biene" }));
  await takeOff("c1");
  expect(await loadSkins()).toEqual(state(["bishop-biene"]));
});

test("mergeSkins: vereinigt, ignoriert unbekannte, behält eigene angelegte, ergänzt fehlende", () => {
  const a = state(["pawn-koch"], { e2: "pawn-koch" });
  const m = mergeSkins(a, {
    owned: ["pawn-pirat", "pawn-koch", "gibt-es-nicht"],
    worn: { e2: "pawn-pirat", d2: "pawn-pirat", g1: "gibt-es-nicht" },
  });
  expect(m.owned.sort()).toEqual(["pawn-koch", "pawn-pirat"]);
  expect(m.worn).toEqual({ e2: "pawn-koch", d2: "pawn-pirat" });
});

test("mergeSkins: ohne Sicherung unverändert", () => {
  const a = state(["pawn-koch"], { e2: "pawn-koch" });
  expect(mergeSkins(a, null)).toBe(a);
  expect(mergeSkins(a, undefined)).toBe(a);
});

test("zwei schnelle Käufe: derselbe Skin wird nur einmal bezahlt", async () => {
  await setGuthaben(5000);
  const [a, b] = await Promise.all([buy("g1", "knight-einhorn"), buy("g1", "knight-einhorn")]);
  expect([a, b].filter(Boolean)).toHaveLength(1);
  expect((await loadBlitze()).guthaben).toBe(2500);
});

test("zwei schnelle Käufe verschiedener Skins: beide gehören dir", async () => {
  await setGuthaben(5000);
  await Promise.all([buy("g1", "knight-einhorn"), buy("b1", "knight-ritterross")]);
  expect((await loadSkins()).owned.sort()).toEqual(["knight-einhorn", "knight-ritterross"]);
  expect((await loadBlitze()).guthaben).toBe(0);
});
