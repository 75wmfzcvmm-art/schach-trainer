// Lädt die Reise einer Eröffnung erst bei Bedarf (je Reise ein eigener Teil des Builds).
import type { JourneyData } from "./journeyMap";

const FILES = import.meta.glob<JourneyData>("../journeys/*.json", { import: "default" });
const fileOf = (slug: string) => `../journeys/${slug}.json`;

export const hasJourney = (slug: string) => fileOf(slug) in FILES;
export async function loadJourney(slug: string): Promise<JourneyData | null> {
  const load = FILES[fileOf(slug)];
  return load ? load() : null;
}
