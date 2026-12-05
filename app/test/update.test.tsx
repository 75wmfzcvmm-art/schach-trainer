import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { UpdateBanner } from "../src/ui/components/UpdateBanner";

test("update banner appears when sw waiting and reloads on tap", () => {
  const onUpdate = vi.fn();
  const { rerender } = render(<UpdateBanner needRefresh={false} onUpdate={onUpdate} />);
  expect(screen.queryByRole("button", { name: /Neu laden/ })).toBeNull();
  rerender(<UpdateBanner needRefresh onUpdate={onUpdate} />);
  fireEvent.click(screen.getByRole("button", { name: /Neu laden/ }));
  expect(onUpdate).toHaveBeenCalled();
});
