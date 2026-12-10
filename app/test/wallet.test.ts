import { beforeEach, expect, test } from "vitest";
import { SKINS } from "../src/core/skins";
import { addXp, buySkin, equipSkin, loadWallet, mergeWallet } from "../src/core/wallet";
import { resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });
const skin = (id: string) => SKINS.find(s => s.id === id)!;
const june = new Date(2026, 5, 10, 12);
const dec = new Date(2026, 11, 10, 12);

test("a new player has no XP and no skins", async () => {
  expect(await loadWallet()).toEqual({ earned: 0, spent: 0, owned: [], equipped: {} });
});

test("earned XP add up; the balance is earned minus spent", async () => {
  await addXp(120);
  await addXp(0);
  await addXp(35);
  expect((await loadWallet()).earned).toBe(155);
});

test("buying a skin spends XP, keeps it forever and puts it on its piece", async () => {
  await addXp(250);
  const r = await buySkin(skin("pawn-h-feuerwehrmann"), june);
  expect(r).toEqual({ ok: true });
  const w = await loadWallet();
  expect(w.spent).toBe(200);
  expect(w.owned).toEqual(["pawn-h-feuerwehrmann"]);
  expect(w.equipped["pawn-h"]).toBe("pawn-h-feuerwehrmann");
});

test("buying fails without enough XP, twice, or outside the special period", async () => {
  await addXp(450);
  expect(await buySkin(skin("king-echter-koenig"), june)).toEqual({ ok: false, reason: "too-expensive" });
  const santa = SKINS.find(s => s.special)!;
  expect(await buySkin(santa, june)).toEqual({ ok: false, reason: "unavailable" });
  expect(await buySkin(santa, dec)).toEqual({ ok: true });
  expect(await buySkin(santa, dec)).toEqual({ ok: false, reason: "owned" });
  expect((await loadWallet()).spent).toBe(santa.price);
});

test("only owned skins can be equipped, and a piece can go back to standard", async () => {
  await addXp(500);
  await buySkin(skin("pawn-h-feuerwehrmann"), june);
  await equipSkin("pawn-h", null);
  expect((await loadWallet()).equipped["pawn-h"]).toBeUndefined();
  await equipSkin("queen", "queen-zauberin");                       // nicht gekauft
  expect((await loadWallet()).equipped.queen).toBeUndefined();
  await equipSkin("pawn-h", "pawn-h-feuerwehrmann");
  expect((await loadWallet()).equipped["pawn-h"]).toBe("pawn-h-feuerwehrmann");
});

test("restoring a backup keeps the higher XP and all skins from both sides", () => {
  const mine = { earned: 300, spent: 200, owned: ["pawn-h-feuerwehrmann"], equipped: { "pawn-h": "pawn-h-feuerwehrmann" } };
  const file = { earned: 500, spent: 300, owned: ["king-echter-koenig"], equipped: { king: "king-echter-koenig" } };
  expect(mergeWallet(mine, file)).toEqual({
    earned: 500, spent: 300, owned: ["king-echter-koenig", "pawn-h-feuerwehrmann"],
    equipped: { "pawn-h": "pawn-h-feuerwehrmann", king: "king-echter-koenig" },
  });
});
