import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import type { MistakeRow } from "../src/core/mistakes";
import type { Card } from "../src/core/types";
import { MyMistakesView } from "../src/ui/screens/MyMistakes";

const base = example.cards[0] as Card;
const card = (id: string, san: string, games: string[]): Card => ({
  ...base, id, type: "my_mistake", entry: "", variation: "Italienisch",
  mistake: { occurrences: games.map(g => ({ gameUrl: g, played: "f3e5", san })) },
});
const row = (c: Card, stage: MistakeRow["stage"]): MistakeRow => ({
  card: c, times: c.mistake!.occurrences.length, games: new Set(c.mistake!.occurrences.map(o => o.gameUrl)).size,
  stage, lastGameUrl: c.mistake!.occurrences.at(-1)!.gameUrl,
});

const a = card("aaaaaaaaaaaa", "Sxe5", ["https://www.chess.com/game/live/1", "https://www.chess.com/game/live/2"]);
const b = card("bbbbbbbbbbbb", "Lc4", ["https://www.chess.com/game/live/3"]);
const c = card("cccccccccccc", "h3", ["https://www.chess.com/game/live/4"]);

test("lists my mistakes with summary, stage and a link to the last game", () => {
  render(<MyMistakesView rows={[row(a, "learning"), row(b, "new"), row(c, "mastered")]} onBack={() => {}} onTrain={() => {}} />);
  expect(screen.getByText("2 offen · 1 gemeistert")).toBeTruthy();
  expect(screen.getByText("Du hast hier 2× Sxe5 gespielt (2 Partien).")).toBeTruthy();
  expect(screen.getAllByText("Lernen").length).toBeGreaterThan(0);
  const links = screen.getAllByRole("link", { name: "Partie ansehen" }) as HTMLAnchorElement[];
  expect(links[0].href).toBe("https://www.chess.com/game/live/2");
});

test("practising starts a session with the open mistakes only, in list order", () => {
  const onTrain = vi.fn();
  render(<MyMistakesView rows={[row(a, "learning"), row(b, "new"), row(c, "mastered")]} onBack={() => {}} onTrain={onTrain} />);
  fireEvent.click(screen.getByRole("button", { name: "Offene Fehler üben (2)" }));
  expect(onTrain).toHaveBeenCalledWith([a, b]);
});

test("without saved mistakes there is a hint how to get some", () => {
  render(<MyMistakesView rows={[]} onBack={() => {}} onTrain={() => {}} />);
  expect(screen.getByText(/Noch keine eigenen Fehler/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: /üben/ })).toBeNull();
});
