import { render, screen } from "@testing-library/preact";
import { expect, test } from "vitest";
import { Gambi, MOODS } from "../src/ui/components/Gambi";
import { Coach } from "../src/ui/components/Coach";

test("Gambi has five moods, each with its own face", () => {
  expect(MOODS).toEqual(["neutral", "happy", "cheer", "think", "warn"]);
  for (const mood of MOODS) {
    const { container, unmount } = render(<Gambi mood={mood} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-label")).toBe("Gambi");
    expect(svg.classList.contains(`gambi--${mood}`)).toBe(true);
    const eyes = svg.querySelector("[data-eyes]")!.getAttribute("data-eyes");
    expect(eyes).toBe(mood === "happy" || mood === "cheer" ? "closed" : "open");
    unmount();
  }
});

test("Gambi shows moods with posture, not with stickers around it", () => {
  const poses = MOODS.map(mood => {
    const { container, unmount } = render(<Gambi mood={mood} />);
    const svg = container.querySelector("svg")!;
    // nur der Körper, keine Sterne, Denkblasen oder Schweißtropfen daneben
    expect(svg.children.length).toBe(1);
    const pose = svg.querySelector(".gambi__head")!.getAttribute("transform");
    unmount();
    return pose;
  });
  expect(new Set(poses).size).toBe(MOODS.length);
});

test("the coach speaks as Gambi", () => {
  render(<Coach mood="cheer" text="Stark!" />);
  expect(screen.getByRole("img", { name: "Gambi" }).classList.contains("gambi--cheer")).toBe(true);
  expect(screen.getByRole("status").textContent).toContain("Stark!");
});
