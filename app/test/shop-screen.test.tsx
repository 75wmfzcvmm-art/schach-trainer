import { fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { ShopScreen, ShopView, wochenText } from "../src/ui/screens/Shop";
import { leer, loadBlitze } from "../src/core/blitze";
import { loadSkins } from "../src/core/skins";
import { putMeta, resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });
/** Satz im Kaufbereich, auch wenn ein Teil fett ist. */
const satz = (re: RegExp) => screen.getByText((_, el) => el?.tagName === "P" && re.test(el.textContent ?? ""));

const props = (over: Partial<Parameters<typeof ShopView>[0]> = {}) => ({
  balance: 1100, total: 1500, skins: { owned: ["pawn-knappe"], worn: { e2: "pawn-knappe" } }, estimate: { proKarte: 17, proWoche: 1040 },
  onBuy: vi.fn(), onWear: vi.fn(), onTakeOff: vi.fn(), ...over,
});

test("zeigt Guthaben und insgesamt gesammelte Blitze mit Blitz, dazu den Satz zu den Blitzen", () => {
  render(<ShopView {...props()} />);
  expect(screen.getByRole("heading", { name: "Shop" })).toBeTruthy();
  expect(screen.getByLabelText("1.100 Blitze Guthaben")).toBeTruthy();
  expect(screen.getByLabelText("1.500 Blitze insgesamt gesammelt")).toBeTruthy();
  expect(screen.getByText("Für jede gelöste Karte. Je länger deine Serie, desto mehr.")).toBeTruthy();
});

test("eigene Figuren als Knöpfe; eine Figur wählen zeigt ihre Skins", () => {
  render(<ShopView {...props()} />);
  const brett = screen.getByRole("group", { name: "Deine Figuren" });
  expect(within(brett).getAllByRole("button")).toHaveLength(16);
  fireEvent.click(within(brett).getByRole("button", { name: "Dame" }));
  expect(screen.getByRole("heading", { name: "Dame" })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Zauberin/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Meereskönigin/ })).toBeTruthy();
});

test("zu teuer: zeigt, was fehlt, und schätzt aus den eigenen letzten Tagen", () => {
  render(<ShopView {...props({ balance: 100 })} />);
  fireEvent.click(screen.getByRole("button", { name: "d-Bauer" }));
  fireEvent.click(screen.getByRole("button", { name: /Koch/ }));
  expect(satz(/fehlen dir noch 900 Blitze\. Das sind etwa 53 Karten\./)).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "Gespart" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Dame" }));
  fireEvent.click(screen.getByRole("button", { name: /Zauberin/ }));
  expect(satz(/fehlen dir noch 6\.900 Blitze\. Das sind etwa 7 Wochen Training\./)).toBeTruthy();
});

test("ohne Training in den letzten 14 Tagen gibt es keine Schätzung", () => {
  render(<ShopView {...props({ balance: 100, estimate: null })} />);
  fireEvent.click(screen.getByRole("button", { name: /Koch/ }));
  expect(satz(/fehlen dir noch 900 Blitze\.$/)).toBeTruthy();
});

test("Wochen-Text: nie weniger als 2 Wochen", () => {
  expect(wochenText(1500, { proKarte: 10, proWoche: 1000 })).toBe("Das sind etwa 2 Wochen Training.");
  expect(wochenText(300, { proKarte: 10, proWoche: 1000 })).toBe("Das sind etwa 30 Karten.");
});

test("kaufen, anlegen, wechseln und ablegen", () => {
  const p = props({ balance: 3000, skins: { owned: ["pawn-knappe"], worn: { e2: "pawn-knappe" } } });
  render(<ShopView {...p} />);
  fireEvent.click(screen.getByRole("button", { name: "d-Bauer" }));
  fireEvent.click(screen.getByRole("button", { name: /Koch/ }));
  fireEvent.click(screen.getByRole("button", { name: "Kaufen für 1.000 Blitze" }));
  expect(p.onBuy).toHaveBeenCalledWith("d2", "pawn-koch");
  fireEvent.click(screen.getByRole("button", { name: /Knappe/ }));
  expect(satz(/trägt gerade dein e-Bauer/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Hierher wechseln" }));
  expect(p.onWear).toHaveBeenCalledWith("d2", "pawn-knappe");
  fireEvent.click(screen.getByRole("button", { name: "e-Bauer" }));
  fireEvent.click(screen.getByRole("button", { name: /Normal/ }));
  fireEvent.click(screen.getByRole("button", { name: "Ablegen" }));
  expect(p.onTakeOff).toHaveBeenCalledWith("e2");
});

test("Shop mit echtem Speicher: Kaufen senkt nur das Guthaben, der Skin ist angelegt", async () => {
  await putMeta("blitze", { ...leer(), guthaben: 1200, gesamt: 1500 });
  render(<ShopScreen />);
  fireEvent.click(await screen.findByRole("button", { name: "e-Bauer" }));
  fireEvent.click(screen.getByRole("button", { name: /Pirat/ }));
  fireEvent.click(screen.getByRole("button", { name: "Kaufen für 1.000 Blitze" }));
  await waitFor(async () => expect((await loadBlitze()).guthaben).toBe(200));
  expect((await loadBlitze()).gesamt).toBe(1500);
  expect(await loadSkins()).toEqual({ owned: ["pawn-pirat"], worn: { e2: "pawn-pirat" } });
  expect(await screen.findByLabelText("200 Blitze Guthaben")).toBeTruthy();
});
