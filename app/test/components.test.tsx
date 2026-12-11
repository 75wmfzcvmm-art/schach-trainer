import { fireEvent, render, screen } from "@testing-library/preact";
import { describe, expect, test, vi } from "vitest";
import { Badge } from "../src/ui/components/Badge";
import { Button } from "../src/ui/components/Button";
import { Coach, PHRASES, pickPhrase } from "../src/ui/components/Coach";
import { ProgressRing } from "../src/ui/components/ProgressRing";
import { StreakFlame } from "../src/ui/components/StreakFlame";
import { TabBar } from "../src/ui/components/TabBar";

describe("Button", () => {
  test("renders variant class and fires onClick", () => {
    const onClick = vi.fn();
    render(<Button variant="success" size="lg" onClick={onClick}>Weiter</Button>);
    const b = screen.getByRole("button", { name: "Weiter" });
    expect(b.className).toContain("btn--success");
    expect(b.className).toContain("btn--lg");
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalledOnce();
  });
  test("disabled button does not fire", () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Los</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Los" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

test("TabBar marks current view", () => {
  const go = vi.fn();
  render(<TabBar current="openings" onSelect={go} />);
  expect(screen.getByRole("button", { name: /Eröffnungen/ }).getAttribute("aria-current")).toBe("page");
  fireEvent.click(screen.getByRole("button", { name: /Analyse/ }));
  expect(go).toHaveBeenCalledWith("analyse");
});

test("ProgressRing exposes aria-valuenow", () => {
  render(<ProgressRing value={0.3} label="12 von 40" />);
  const ring = screen.getByRole("progressbar");
  expect(ring.getAttribute("aria-valuenow")).toBe("30");
  expect(ring.getAttribute("aria-label")).toBe("12 von 40");
});

test("StreakFlame shows days", () => {
  render(<StreakFlame days={7} />);
  expect(screen.getByText("7")).toBeTruthy();
  expect(screen.getByLabelText("Serie: 7 Tage")).toBeTruthy();
});

describe("Coach", () => {
  test("has at least three phrases per mood", () => {
    for (const list of Object.values(PHRASES)) expect(list.length).toBeGreaterThanOrEqual(3);
  });
  test("pickPhrase uses the mood list", () => {
    expect(PHRASES.happy).toContain(pickPhrase("happy", () => 0.99));
    expect(pickPhrase("warn", () => 0)).toBe(PHRASES.warn[0]);
  });
  test("renders given text", () => {
    render(<Coach mood="neutral" text="Schau genau hin." />);
    expect(screen.getByText("Schau genau hin.")).toBeTruthy();
  });
});

test("Badge has accessible German label", () => {
  render(<Badge kind="blunder" />);
  expect(screen.getByLabelText("Patzer")).toBeTruthy();
});

test("Coach glossary terms reveal their explanation", async () => {
  render(<Coach mood="neutral" text="Das Zentrum ist wichtig." glossary />);
  const term = screen.getByRole("button", { name: "Zentrum" });
  expect(term.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(term);
  expect(screen.getByText(/^Zentrum: die vier Felder/)).toBeTruthy();
  expect(term.getAttribute("aria-expanded")).toBe("true");
});

test("Coach without glossary has no term buttons", () => {
  render(<Coach mood="neutral" text="Das Zentrum ist wichtig." />);
  expect(screen.queryByRole("button")).toBeNull();
});
