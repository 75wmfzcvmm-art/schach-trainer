import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { openDB } from "idb";
import guardSrc from "../src/guard/guard.js?raw";

type Guard = { rescue(reason?: string): void; collect(): Promise<{ kind: string; databases: Record<string, Record<string, [string, unknown][]>> }> };
const w = window as unknown as { __guard: Guard; __appMounted?: boolean; __guardShown?: boolean };

function install() { new Function(guardSrc)(); }

beforeEach(() => { document.body.innerHTML = '<div id="app"></div>'; delete w.__appMounted; delete w.__guardShown; });
afterEach(() => { vi.useRealTimers(); });

test("guard shows rescue screen on startup error", () => {
  install();
  window.dispatchEvent(new ErrorEvent("error", { message: "kaputt" }));
  expect(document.body.textContent).toContain("Die App konnte nicht starten");
  expect(document.querySelector("#rescue-export")).toBeTruthy();
  expect(document.querySelector("#rescue-repair")).toBeTruthy();
});

test("no rescue after app mounted", () => {
  install();
  w.__appMounted = true;
  window.dispatchEvent(new ErrorEvent("error", { message: "später" }));
  expect(document.body.textContent).not.toContain("Die App konnte nicht starten");
});

test("guard watchdog after 10s", () => {
  vi.useFakeTimers();
  install();
  vi.advanceTimersByTime(9900);
  expect(document.body.textContent).not.toContain("Die App konnte nicht starten");
  vi.advanceTimersByTime(200);
  expect(document.body.textContent).toContain("Die App konnte nicht starten");
});

test("rescue export contains old and new data", async () => {
  const a = await openDB("muster-trainer", 1, { upgrade: d => { d.createObjectStore("states"); d.createObjectStore("cards"); d.createObjectStore("meta"); } });
  await a.put("states", { stability: 3 }, "abc");
  a.close();
  const b = await openDB("schach-state", 1, { upgrade: d => { d.createObjectStore("state"); } });
  await b.put("state", { stability: 2 }, "old1");
  b.close();
  install();
  const data = await w.__guard.collect();
  expect(data.kind).toBe("muster-trainer-rescue");
  expect(data.databases["muster-trainer"].states).toEqual([["abc", { stability: 3 }]]);
  expect(data.databases["schach-state"].state).toEqual([["old1", { stability: 2 }]]);
  expect(data.databases["schach-cards"]).toBeUndefined();
  expect((await indexedDB.databases()).map(d => d.name)).not.toContain("schach-cards");
});

test("startet die App nach dem 10-s-Hinweis doch noch, verschwindet der Hinweis", () => {
  vi.useFakeTimers();
  install();
  vi.advanceTimersByTime(10000);
  expect(document.querySelector("#rescue")).toBeTruthy();
  (w.__guard as unknown as { mounted(): void }).mounted();
  expect(document.querySelector("#rescue")).toBeNull();
  expect(w.__appMounted).toBe(true);
});

test("nach einem echten Startfehler bleibt der Hinweis stehen", () => {
  install();
  window.dispatchEvent(new ErrorEvent("error", { message: "kaputt" }));
  (w.__guard as unknown as { mounted(): void }).mounted();
  expect(document.querySelector("#rescue")).toBeTruthy();
});
