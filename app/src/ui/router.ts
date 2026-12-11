import { signal } from "@preact/signals";

export type View = "home" | "openings" | "analyse" | "ranking" | "settings" | "train" | "done" | "kit" | "progress" | "basics";
const VIEWS: View[] = ["home", "openings", "analyse", "ranking", "settings", "train", "done", "kit", "progress", "basics"];

function parse(hash: string): View {
  const v = hash.replace(/^#\/?/, "").split("/")[0] as View;
  return VIEWS.includes(v) ? v : "home";
}

export function lessonParam(): string | undefined {
  return typeof location !== "undefined" && parse(location.hash) === "basics"
    ? location.hash.replace(/^#\/?/, "").split("/")[1]
    : undefined;
}

export const currentView = signal<View>(typeof location !== "undefined" ? parse(location.hash) : "home");

export function navigate(view: View): void {
  currentView.value = view;
  if (typeof location !== "undefined" && parse(location.hash) !== view) location.hash = `#/${view}`;
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => (currentView.value = parse(location.hash)));
}
