import { expect, test } from "vitest";
import { estimateMinutes } from "../src/core/config";

test("rechnet Wiederholungen nach Fehlern und die Zugabe mit ein", () => {
  expect(estimateMinutes(0)).toBe(0);
  expect(estimateMinutes(1)).toBe(1);
  expect(estimateMinutes(2)).toBe(2);
  expect(estimateMinutes(5)).toBe(4);
  expect(estimateMinutes(20)).toBe(16);
});
