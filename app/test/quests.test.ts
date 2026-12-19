import { beforeEach, expect, test } from "vitest";
import { loadBlitze } from "../src/core/blitze";
import {
  claimQuest, dailyQuests, loadQuests, QUEST_OPTIONS, questText, reportCard,
} from "../src/core/quests";
import { resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

const tag = (s: string) => new Date(`${s}T12:00:00`);

test("drei verschiedene Aufgaben je Tag, immer gleich aus dem Datum gewählt", () => {
  const day = "2026-12-19";
  const quests = dailyQuests(day);
  expect(quests).toHaveLength(3);
  expect(new Set(quests.map(q => q.kind)).size).toBe(3);
  expect(dailyQuests(day)).toEqual(quests);
  for (const q of quests) {
    expect(QUEST_OPTIONS[q.kind].ns).toContain(q.n);
    expect(q.reward).toBe(QUEST_OPTIONS[q.kind].reward);
    expect(questText(q)).toContain(String(q.n));
  }
});

test("loadQuests legt den Tag an, behält den Fortschritt und beginnt am nächsten Tag neu", async () => {
  const now = tag("2026-12-19");
  const first = await loadQuests(now);
  expect(first.day).toBe("2026-12-19");
  expect(first.quests).toEqual(dailyQuests("2026-12-19").map(q => ({ ...q, progress: 0, claimed: false })));
  expect(await loadQuests(tag("2026-12-19"))).toEqual(first);
  const next = await loadQuests(tag("2026-12-20"));
  expect(next.day).toBe("2026-12-20");
  expect(next.quests.every(q => q.progress === 0 && !q.claimed)).toBe(true);
});

test("reportCard zählt saubere, neue und alle Karten und merkt sich die höchste Serie", async () => {
  const now = tag("2026-12-19");
  const start = await loadQuests(now);
  await reportCard(now, { clean: true, combo: 4, fresh: true });
  const after = await loadQuests(now);
  for (const q of after.quests) {
    if (q.kind === "combo") expect(q.progress).toBe(Math.min(q.n, 4));
    else expect(q.progress).toBe(Math.min(q.n, 1));
  }

  // Nicht sauber und nicht neu: nur die Karten-Aufgabe zählt weiter, die Serie bleibt der Höchstwert.
  await reportCard(now, { clean: false, combo: 2, fresh: false });
  const again = await loadQuests(now);
  for (const q of again.quests) {
    const before = after.quests.find(x => x.kind === q.kind)!;
    if (q.kind === "cards") expect(q.progress).toBe(Math.min(q.n, before.progress + 1));
    else expect(q.progress).toBe(before.progress);
  }

  await reportCard(now, { clean: true, combo: 9, fresh: true });
  const last = await loadQuests(now);
  const combo = last.quests.find(q => q.kind === "combo");
  if (combo) expect(combo.progress).toBe(Math.min(combo.n, 9));
  expect(start.quests.every(q => q.progress === 0)).toBe(true);
});

test("claimQuest gibt nur für fertige, noch nicht abgeholte Aufgaben Blitze und schreibt sie gut", async () => {
  const now = tag("2026-12-19");
  const start = await loadQuests(now);
  expect(await claimQuest(now, 0)).toBe(0);
  expect(await claimQuest(now, 99)).toBe(0);

  for (let i = 0; i < 12; i++) await reportCard(now, { clean: true, combo: 9, fresh: true });
  const ready = await loadQuests(now);
  expect(ready.quests.every(q => q.progress === q.n)).toBe(true);

  const reward = start.quests[0].reward;
  expect(await claimQuest(now, 0)).toBe(reward);
  const blitze = await loadBlitze();
  expect(blitze.guthaben).toBe(reward);
  expect(blitze.gesamt).toBe(reward);
  expect((await loadQuests(now)).quests[0].claimed).toBe(true);
  expect(await claimQuest(now, 0)).toBe(0);
});
