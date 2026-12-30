import { fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, expect, test } from "vitest";
import { putMeta, resetDb } from "../src/data/db";
import { ERFOLGE, erreicht, laengsteSerie, merkeLiga, merkeSerie, pruefeErfolge, type ErfolgStand } from "../src/core/erfolge";
import { ErfolgFeier, neueErfolge, zeigeErfolge } from "../src/ui/components/ErfolgFeier";

beforeEach(async () => { await resetDb(); neueErfolge.value = []; });

const leer: ErfolgStand = { tageAmStueck: 0, besteSerie: 0, fallen: 0, gemeistert: 0, blitze: 0, tageTrainiert: 0, eroeffnungen: 0, grundlagen: 0, liga: 0 };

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

test("zwei Prüfungen gleichzeitig melden dieselbe Errungenschaft nur einmal", async () => {
  await pruefeErfolge();
  await merkeSerie(12);
  const [a, b] = await Promise.all([pruefeErfolge(), pruefeErfolge()]);
  expect([...a, ...b].map(d => d.id)).toEqual(["serie-10"]);
});

test("beste Serie fällt nicht zurück", async () => {
  await pruefeErfolge();
  await merkeSerie(30);
  await merkeSerie(4);
  expect((await pruefeErfolge()).map(d => d.id)).toEqual(["serie-10", "serie-25"]);
});

test("jeder Aufstieg in der Liga gibt ein Abzeichen, ein Abstieg nimmt keins weg", async () => {
  await pruefeErfolge();
  await merkeLiga(0);
  expect(await pruefeErfolge()).toEqual([]);
  expect(await merkeLiga(1)).toBe(true);
  expect((await pruefeErfolge()).map(d => d.name)).toEqual(["Bronze-Liga"]);
  await merkeLiga(2);
  expect((await pruefeErfolge()).map(d => d.name)).toEqual(["Silber-Liga"]);
  expect(await merkeLiga(1)).toBe(false);
  expect(await merkeLiga(2)).toBe(false);   // wieder aufgestiegen: keine zweite Feier
  expect(await pruefeErfolge()).toEqual([]);
});

test("die Feier zum Aufstieg nennt den Anlass", async () => {
  render(<ErfolgFeier />);
  zeigeErfolge([ERFOLGE.find(d => d.id === "liga-4")!]);
  expect(await screen.findByRole("dialog", { name: "Diamant-Liga" })).toBeTruthy();
  expect(screen.getByText("Aufgestiegen!")).toBeTruthy();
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
