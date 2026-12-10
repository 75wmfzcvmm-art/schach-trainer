import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { SKINS } from "../src/core/skins";
import type { Wallet } from "../src/core/wallet";
import { ShopView } from "../src/ui/screens/Shop";

const dec = new Date(2026, 11, 10, 12);
const june = new Date(2026, 5, 10, 12);
const wallet = (w: Partial<Wallet> = {}): Wallet => ({ earned: 520, spent: 200, owned: ["pawn-h-feuerwehrmann"], equipped: { "pawn-h": "pawn-h-feuerwehrmann" }, ...w });
const props = (over: Partial<Parameters<typeof ShopView>[0]> = {}) => ({ wallet: wallet(), now: dec, onBuy: vi.fn(), onEquip: vi.fn(), onBack: vi.fn(), ...over });

test("the shop shows balance and level and every piece with a skin", () => {
  render(<ShopView {...props()} />);
  expect(screen.getByLabelText("320 XP zum Ausgeben")).toBeTruthy();
  expect(screen.getByText("Stufe 4")).toBeTruthy();                 // 520 = 100 + 150 + 200 + 70 → Stufe 4
  for (const s of SKINS) expect(screen.getByText(s.name)).toBeTruthy();
  expect(screen.getByText("Weihnachts-Spezial · nur bis 26.12.")).toBeTruthy();
});

test("buying: affordable skins can be bought, others say how much is missing", () => {
  const p = props();
  render(<ShopView {...p} />);
  fireEvent.click(screen.getByRole("button", { name: "Pirat kaufen für 200 XP" }));
  expect(p.onBuy).toHaveBeenCalledWith(SKINS.find(s => s.id === "pawn-a-pirat"));
  const king = screen.getByRole("button", { name: "Echter König: noch 180 XP" }) as HTMLButtonElement;
  expect(king.disabled).toBe(true);
});

test("an owned skin can be taken off and put on again", () => {
  const p = props();
  const { rerender } = render(<ShopView {...p} />);
  fireEvent.click(screen.getByRole("button", { name: "Feuerwehrmann ablegen" }));
  expect(p.onEquip).toHaveBeenCalledWith("pawn-h", null);
  rerender(<ShopView {...p} wallet={wallet({ equipped: {} })} />);
  fireEvent.click(screen.getByRole("button", { name: "Feuerwehrmann anziehen" }));
  expect(p.onEquip).toHaveBeenCalledWith("pawn-h", "pawn-h-feuerwehrmann");
});

test("outside December the Christmas special is not offered", () => {
  render(<ShopView {...props({ now: june })} />);
  expect(screen.queryByText("Weihnachtsmann")).toBeNull();
});

test("the shop shows each skin as its costumed piece", () => {
  const { container } = render(<ShopView {...props()} />);
  const imgs = [...container.querySelectorAll(".shop__piece img")] as HTMLImageElement[];
  expect(imgs).toHaveLength(SKINS.length);
  expect(imgs.every(i => i.getAttribute("src")!.startsWith("data:image/svg+xml"))).toBe(true);
});
