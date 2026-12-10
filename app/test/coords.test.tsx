import { render } from "@testing-library/preact";
import { expect, test } from "vitest";
import { BoardCoords } from "../src/ui/components/BoardCoords";
import { MiniBoard } from "../src/ui/components/MiniBoard";

const labels = (el: Element, kind: string) => [...el.querySelectorAll(`.coord--${kind}`)].map(e => e.textContent);

test("all eight ranks and files are labelled, from White's side", () => {
  const { container } = render(<BoardCoords orientation="white" />);
  expect(labels(container, "rank")).toEqual(["8", "7", "6", "5", "4", "3", "2", "1"]);
  expect(labels(container, "file")).toEqual(["a", "b", "c", "d", "e", "f", "g", "h"]);
});

test("from Black's side the labels are mirrored", () => {
  const { container } = render(<BoardCoords orientation="black" />);
  expect(labels(container, "rank")).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
  expect(labels(container, "file")).toEqual(["h", "g", "f", "e", "d", "c", "b", "a"]);
});

test("each label takes the opposite colour of its square so it stays readable", () => {
  const { container } = render(<BoardCoords orientation="white" />);
  const a1 = [...container.querySelectorAll(".coord--file")][0];
  const b1 = [...container.querySelectorAll(".coord--file")][1];
  expect(a1.classList.contains("coord--on-dark")).toBe(true);    // a1 ist dunkel
  expect(b1.classList.contains("coord--on-dark")).toBe(false);
});

test("small boards show the coordinates too", () => {
  const { container } = render(<MiniBoard moves={[]} orientation="black" label="Start" size={72} />);
  expect(labels(container, "rank")).toHaveLength(8);
  expect(labels(container, "file")[0]).toBe("h");
});
