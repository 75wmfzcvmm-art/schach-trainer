import { fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, expect, test } from "vitest";
import { putMeta, resetDb } from "../src/data/db";
import { ERFOLGE, erreicht, laengsteSerie, merkeSerie, pruefeErfolge, type ErfolgStand } from "../src/core/erfolge";
import { ErfolgFeier, neueErfolge, zeigeErfolge } from "../src/ui/components/ErfolgFeier";

beforeEach(async () => { await resetDb(); neueErfolge.value = []; });

const leer: ErfolgStand = { tageAmStueck: 0, besteSerie: 0, fallen: 0, gemeistert: 0, blitze: 0, tageTrainiert: 0, eroeffnungen: 0, grundlagen: 0 };

test("längste Serie über Monatsgrenzen, mit Serienschutz-Tagen", () => {
  expect(laengsteSerie(["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-05"])).toBe(3);
  expect(laengsteSerie(["2026-12-01", "2026-12-03"], ["2026-12-02"])).toBe(3);
  expect(laengsteSerie([])).toBe(0);
});

test("jede Errungenschaft hat eine eindeutige ID und steigt je Familie an", () => {
  expect(new Set(ERFOLGE.map(d => d.id)).size).toBe(ERFOLGE.length);
  for (const f of new Set(ERFOLGE.map(d => d.familie))) {
    const ziele = ERFOLGE.filter(d => d.familie === f).map(d => d.ziel);
    expect([...ziele].sort((a, b) => a - b)).toEqual(ziele);
  }
  expect(erreicht(ERFOLGE.find(d => d.id === "serie-10")!, { ...leer, besteSerie: 10 })).toBe(true);
});

test("erster Lauf trägt schon Erreichtes still ein, danach wird nur Neues gemeldet", async () => {
  await putMeta("progress", { days: ["2026-12-01", "2026-12-02", "2026-12-03"] });
  expect(await pruefeErfolge(new Date(2026, 11, 3))).toEqual([]);
  await merkeSerie(12);
  const neu = await pruefeErfolge(new Date(2026, 11, 3));
  expect(neu.map(d => d.id)).toEqual(["serie-10"]);
  expect(await pruefeErfolge(new Date(2026, 11, 3))).toEqual([]);
});

test("beste Serie fällt nicht zurück", async () => {
  await pruefeErfolge();
  await merkeSerie(30);
  await merkeSerie(4);
  expect((await pruefeErfolge()).map(d => d.id)).toEqual(["serie-10", "serie-25"]);
});

test("Feier zeigt eine nach der anderen und schließt", () => {
  const [a, b] = ERFOLGE;
  render(<ErfolgFeier />);
  zeigeErfolge([a, b]);
  return Promise.resolve().then(async () => {
    expect(await screen.findByRole("dialog", { name: a.name })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Weiter (1 mehr)" }));
    expect(await screen.findByRole("dialog", { name: b.name })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Super!" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
