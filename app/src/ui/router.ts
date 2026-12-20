import { signal } from "@preact/signals";
import { parseChallenge, type Challenge } from "../core/challenge";

export type View = "home" | "openings" | "analyse" | "ranking" | "settings" | "train" | "done" | "kit" | "progress" | "basics" | "journey" | "shop" | "album" | "challenge";
const VIEWS: View[] = ["home", "openings", "analyse", "ranking", "settings", "train", "done", "kit", "progress", "basics", "journey", "shop", "album", "challenge"];

function parse(hash: string): View {
  const v = hash.replace(/^#\/?/, "").split("/")[0] as View;
  return VIEWS.includes(v) ? v : "home";
}

export function lessonParam(): string | undefined {
  return typeof location !== "undefined" && parse(location.hash) === "basics"
    ? location.hash.replace(/^#\/?/, "").split("/")[1]
    : undefined;
}

/** Eröffnung der Reiseansicht: #/journey/<slug> */
export function journeyParam(): string | undefined {
  return typeof location !== "undefined" && parse(location.hash) === "journey"
    ? location.hash.replace(/^#\/?/, "").split("/")[1]
    : undefined;
}

/** Öffnet die Reise einer Eröffnung. */
export function openJourney(slug: string): void {
  location.hash = `#/journey/${slug}`;
  currentView.value = "journey";
}

export const currentView = signal<View>(typeof location !== "undefined" ? parse(location.hash) : "home");

/** Herausforderung aus dem Link (#/challenge/<id>?t=…&s=…); außerhalb dieser Seite null. */
export const currentChallenge = signal<Challenge | null>(typeof location !== "undefined" ? parseChallenge(location.hash) : null);

export function navigate(view: View): void {
  currentView.value = view;
  if (typeof location !== "undefined" && parse(location.hash) !== view) location.hash = `#/${view}`;
  currentChallenge.value = typeof location !== "undefined" ? parseChallenge(location.hash) : null;
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    currentView.value = parse(location.hash);
    currentChallenge.value = parseChallenge(location.hash);
  });
}
