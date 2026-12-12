import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { DeleteAllData } from "../src/ui/components/DeleteAllData";

const openSheet = async () => {
  fireEvent.click(screen.getByRole("button", { name: "Alle meine Daten löschen" }));
  return screen.findByRole("button", { name: "Endgültig löschen" });
};

test("nothing is deleted until the user confirms", async () => {
  const wipe = vi.fn(async () => undefined);
  render(<DeleteAllData wipe={wipe} restart={vi.fn()} />);
  await openSheet();
  expect(screen.getByText(/lässt sich nicht rückgängig machen/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Vorher Sicherung herunterladen" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }));
  expect(wipe).not.toHaveBeenCalled();
});

test("confirming deletes everything and restarts the app", async () => {
  const wipe = vi.fn(async () => undefined);
  const restart = vi.fn();
  render(<DeleteAllData wipe={wipe} restart={restart} />);
  fireEvent.click(await openSheet());
  await waitFor(() => expect(restart).toHaveBeenCalled());
  expect(wipe).toHaveBeenCalledTimes(1);
});

test("a server error is shown and the app does not restart", async () => {
  const restart = vi.fn();
  render(<DeleteAllData wipe={async () => { throw new Error("Es wurde nichts gelöscht"); }} restart={restart} />);
  fireEvent.click(await openSheet());
  expect((await screen.findByRole("alert")).textContent).toContain("nichts gelöscht");
  expect(restart).not.toHaveBeenCalled();
  expect((screen.getByRole("button", { name: "Endgültig löschen" }) as HTMLButtonElement).disabled).toBe(false);
});
