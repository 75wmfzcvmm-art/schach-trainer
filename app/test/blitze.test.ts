import { beforeEach, expect, test } from "vitest";
import {
  BLITZE, START_STAND, blitzeFuer, gutschreiben, letzteTage, leer, loadBlitze, mergeBlitze, naechsterStand,
  creditCard, geschenkFaellig, oeffneGeschenk, schaetzung, type Blitze,
} from "../src/core/blitze";
import { resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

const tag = (s: string) => new Date(`${s}T12:00:00`);

test("Gutschrift folgt der Fibonacci-Folge, ab der 6. Karte gleichbleibend", () => {
  expect([1, 2, 3, 4, 5, 6, 7, 20].map(s => blitzeFuer(s))).toEqual([1, 2, 3, 5, 8, 13, 13, 13]);
  expect(blitzeFuer(0)).toBe(1);
  // Vorsprung 2 (neue Spieler): 3, 5, 8 …; nach einem Fehler die Stufe davor
  expect([1, 2, 3, 6].map(s => blitzeFuer(s, 2))).toEqual([3, 5, 8, 34]);
  expect(blitzeFuer(0, 2)).toBe(2);
  expect(blitzeFuer(50, 4)).toBe(89);
});

test("Vorsprung wie im Entwurf: Startwert, erst ab 3 Trainingstagen angepasst, höchstens 0,2 je Tag", () => {
  expect(naechsterStand(START_STAND, []).heute).toBe(2);
  expect(naechsterStand(START_STAND, [500, 500]).ziel).toBe(2);
  const viel = naechsterStand(START_STAND, Array(14).fill(2000));
  expect(viel.ziel).toBeCloseTo(1.8);
  const wenig = naechsterStand(START_STAND, [10, 0, 10, 0, 10]);
  expect(wenig.ziel).toBeCloseTo(2.2);
  // Zwischenwerte verteilen sich auf ganze Stufen
  let s = { ...START_STAND, ziel: 1.5 };
  const stufen = [];
  for (let i = 0; i < 4; i++) { s = naechsterStand(s, []); stufen.push(s.heute); }
  expect(stufen.reduce((a, b) => a + b, 0)).toBe(6);
});

test("alle starten bei 0", async () => {
  const b = await loadBlitze();
  expect(b.guthaben).toBe(0);
  expect(b.gesamt).toBe(0);
  expect(b.tage).toEqual({});
});

test("erste Gutschrift des Tages rechnet den Vorsprung einmal, speichert Grundwert und Gutschrift je Tag", () => {
  let b = leer();
  const r1 = gutschreiben(b, 1, tag("2026-12-01"));
  expect(r1.n).toBe(3); // Startvorsprung 2: 3, 5, 8 …
  b = r1.b;
  const r2 = gutschreiben(b, 2, tag("2026-12-01"));
  expect(r2.n).toBe(5);
  b = r2.b;
  expect(b.guthaben).toBe(8);
  expect(b.gesamt).toBe(8);
  expect(b.tage["2026-12-01"]).toEqual({ g: 3, b: 8, k: 2 });
  expect(b.stand.tag).toBe("2026-12-01");
});

test("letzte Tage: Kalendertage vor heute ab dem ersten Trainingstag, höchstens 14, Lücken als 0", () => {
  const b: Blitze = { ...leer(), tage: { "2026-12-01": { g: 10, b: 30, k: 5 }, "2026-12-03": { g: 7, b: 20, k: 3 } } };
  expect(letzteTage(b, "2026-12-04")).toEqual([10, 0, 7]);
  expect(letzteTage(b, "2026-12-01")).toEqual([]);
  expect(letzteTage(b, "2026-12-30")).toHaveLength(14);
});

test("Gutschriften werden gespeichert und nacheinander verbucht", async () => {
  const now = tag("2026-12-01");
  const ns = await Promise.all([creditCard(1, now), creditCard(2, now), creditCard(0, now)]);
  expect(ns).toEqual([3, 5, 2]);
  const b = await loadBlitze();
  expect(b.guthaben).toBe(10);
  expect(b.tage["2026-12-01"].k).toBe(3);
});

test("Startgeschenk: erst nach dem ersten Training fällig, genau einmal 100", async () => {
  expect(geschenkFaellig(await loadBlitze())).toBe(false);
  await creditCard(1, tag("2026-12-01"));
  expect(geschenkFaellig(await loadBlitze())).toBe(true);
  expect(await oeffneGeschenk()).toBe(BLITZE.geschenk);
  expect(await oeffneGeschenk()).toBe(0);
  const b = await loadBlitze();
  expect(b.guthaben).toBe(3 + 100);
  expect(b.gesamt).toBe(3 + 100);
  expect(geschenkFaellig(b)).toBe(false);
});

test("Schätzung aus den eigenen letzten 14 Tagen", () => {
  const b: Blitze = { ...leer(), tage: { "2026-12-01": { g: 50, b: 140, k: 10 }, "2026-12-02": { g: 50, b: 140, k: 10 } } };
  const s = schaetzung(b, "2026-12-03")!;
  expect(s.proKarte).toBe(14);
  expect(s.proWoche).toBe(280 / 7 * 7);
  expect(schaetzung(leer(), "2026-12-03")).toBeNull();
  // Ältere Tage zählen nicht
  expect(schaetzung(b, "2027-01-30")).toBeNull();
});

test("Zusammenführen beim Wiederherstellen: höherer Stand gewinnt, Tage und Geschenk bleiben", () => {
  const a: Blitze = { ...leer(), guthaben: 50, gesamt: 300, tage: { "2026-12-01": { g: 1, b: 1, k: 1 } }, geschenk: true };
  const b: Blitze = { ...leer(), guthaben: 900, gesamt: 1000, tage: { "2026-12-02": { g: 2, b: 2, k: 2 } } };
  const m = mergeBlitze(a, b);
  // Nur a hatte das Geschenk geöffnet: der Sieger b bekommt die 100 nachgetragen.
  expect(m.guthaben).toBe(1000);
  expect(m.gesamt).toBe(1100);
  expect(Object.keys(m.tage).sort()).toEqual(["2026-12-01", "2026-12-02"]);
  expect(m.geschenk).toBe(true);
  expect(mergeBlitze(b, undefined)).toEqual(b);
});

test("Wiederherstellen: Geschenk nur in der Sicherung geöffnet, Gerät weiter vorn → die 100 kommen dazu", () => {
  const a: Blitze = { ...leer(), guthaben: 1000, gesamt: 1000, tage: { "2026-12-04": { g: 1, b: 1, k: 1 } } };
  const m = mergeBlitze(a, { ...leer(), guthaben: 100, gesamt: 100, geschenk: true });
  expect(m.geschenk).toBe(true);
  expect(m.guthaben).toBe(1100);
  expect(m.gesamt).toBe(1100);
});

test("Wiederherstellen: kaputte Zahlen werden abgefangen", () => {
  const m = mergeBlitze(leer(), { ...leer(), gesamt: 999999, guthaben: -5000, stand: { ziel: 2, rest: 0, heute: 100, tag: "2026-12-04" } });
  expect(m.guthaben).toBe(0);
  expect(m.stand.heute).toBeLessThanOrEqual(BLITZE.vorsprung.max);
  const n = mergeBlitze(leer(), { ...leer(), gesamt: 500, guthaben: 900 });
  expect(n.guthaben).toBe(500);
  expect(gutschreiben(m, 6, tag("2026-12-04")).n).toBeGreaterThan(0);
});

test("Wiederherstellen läuft über dieselbe Kette wie Gutschriften", async () => {
  const { restoreBlitze } = await import("../src/core/blitze");
  await creditCard(1, tag("2026-12-04"));
  const offen = creditCard(1, tag("2026-12-04"));
  await restoreBlitze({ ...leer(), gesamt: 0 });
  await offen;
  expect((await loadBlitze()).tage["2026-12-04"].k).toBe(2);
});

test("Anpassung aus: kein Vorsprung, Tageswerte werden trotzdem gezählt", () => {
  const tage = Object.fromEntries(["2026-12-01", "2026-12-02", "2026-12-03"].map(d => [d, { g: 1, b: 1, k: 1 }]));
  const b: Blitze = { ...leer(), tage, stand: { ziel: 4, rest: 0, heute: 4, tag: "2026-12-03" } };
  const r = gutschreiben(b, 6, tag("2026-12-04"), false);
  expect(r.n).toBe(blitzeFuer(6, 0));
  expect(r.b.tage["2026-12-04"].k).toBe(1);
  expect(r.b.stand).toEqual(b.stand);   // angepasster Stand bleibt für später unberührt
});

test("creditCard folgt dem Schalter „Training an mich anpassen“", async () => {
  const { saveSettings, loadSettings } = await import("../src/core/settings");
  await saveSettings({ ...(await loadSettings()), adaptive: false });
  await putMetaStand();
  expect(await creditCard(6, tag("2026-12-04"))).toBe(blitzeFuer(6, 0));
});

async function putMetaStand() {
  const { putMeta } = await import("../src/data/db");
  await putMeta("blitze", { ...leer(), stand: { ziel: 4, rest: 0, heute: 4, tag: "2026-12-04" } });
}
