import { expect, test } from "vitest";
import { MOVE_SPEEDS, moveTimings } from "../src/core/speed";

test("normal speed pauses long enough to follow, but pieces glide quickly", () => {
  const t = moveTimings(3);
  expect(MOVE_SPEEDS[2].label).toBe("Normal");
  expect(t.replayMs).toBeGreaterThanOrEqual(700);      // vorher 350 ms
  expect(t.replyMs).toBeGreaterThanOrEqual(600);       // vorher 300 ms
  expect(t.animationMs).toBeLessThanOrEqual(100);      // 280 und 150 ms wirkten zäh
});

test("five levels from very slow to very fast, everything scales together", () => {
  expect(MOVE_SPEEDS.map(s => s.label)).toEqual(["Sehr langsam", "Langsam", "Normal", "Schnell", "Sehr schnell"]);
  const all = [1, 2, 3, 4, 5].map(moveTimings);
  for (let i = 1; i < all.length; i++) {
    expect(all[i].replayMs).toBeLessThan(all[i - 1].replayMs);
    expect(all[i].replyMs).toBeLessThan(all[i - 1].replyMs);
    expect(all[i].replayTotalMs).toBeLessThan(all[i - 1].replayTotalMs);
    expect(all[i].animationMs).toBeLessThanOrEqual(all[i - 1].animationMs);
  }
  expect(moveTimings(0)).toEqual(moveTimings(1));
  expect(moveTimings(9)).toEqual(moveTimings(5));
});
