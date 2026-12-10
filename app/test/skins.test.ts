import { expect, test } from "vitest";
import { canBuy, isAvailable, PieceSlot, shopList, SKINS } from "../src/core/skins";

const at = (date: string): Date => new Date(`${date}T12:00:00`);
const santa = SKINS.find((skin) => skin.id === "king-weihnachtsmann")!;

test("the catalog has unique ids and covers all sixteen regular slots", () => {
  expect(new Set(SKINS.map((skin) => skin.id)).size).toBe(SKINS.length);
  const slots = new Set(SKINS.filter((skin) => !skin.special).map((skin) => skin.slot));
  expect(slots.size).toBe(16);
  const expected: PieceSlot[] = ["king", "queen", "rook-a", "rook-h", "knight-b", "knight-g", "bishop-c", "bishop-f", "pawn-a", "pawn-b", "pawn-c", "pawn-d", "pawn-e", "pawn-f", "pawn-g", "pawn-h"];
  for (const slot of expected) expect(slots.has(slot)).toBe(true);
});

test("seasonal availability includes both endpoints", () => {
  expect(isAvailable(santa, at("2026-11-30"))).toBe(false);
  expect(isAvailable(santa, at("2026-12-01"))).toBe(true);
  expect(isAvailable(santa, at("2026-12-26"))).toBe(true);
  expect(isAvailable(santa, at("2026-12-27"))).toBe(false);
});

test("canBuy returns ownership, availability, cost, or success in order", () => {
  expect(canBuy(santa, 1000, [santa.id], at("2026-06-01"))).toEqual({ ok: false, reason: "owned" });
  expect(canBuy(santa, 1000, [], at("2026-06-01"))).toEqual({ ok: false, reason: "unavailable" });
  expect(canBuy(santa, 399, [], at("2026-12-01"))).toEqual({ ok: false, reason: "too-expensive" });
  expect(canBuy(santa, 400, [], at("2026-12-01"))).toEqual({ ok: true });
});

test("shopList hides unavailable seasonal skins unless owned", () => {
  expect(shopList(at("2026-06-01"), []).some((skin) => skin.id === santa.id)).toBe(false);
  expect(shopList(at("2026-06-01"), [santa.id]).some((skin) => skin.id === santa.id)).toBe(true);
});
