import { fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, expect, test } from "vitest";
import { bugAsk, FehlerFenster } from "../src/ui/components/FehlerFenster";

afterEach(() => { bugAsk.value = false; });

test("zeigt nichts, solange nicht gefragt wird", () => {
  render(<FehlerFenster />);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("meldet per E-Mail an den Support, „Gerade nicht“ schließt", () => {
  bugAsk.value = true;
  render(<FehlerFenster />);
  expect(screen.getByRole("link", { name: "Fehler melden" }).getAttribute("href")).toContain("mailto:support@zugzy.app");
  fireEvent.click(screen.getByRole("button", { name: "Gerade nicht" }));
  expect(bugAsk.value).toBe(false);
});
