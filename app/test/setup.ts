import "fake-indexeddb/auto";
import { cleanup } from "@testing-library/preact";
import { afterEach } from "vitest";

afterEach(() => cleanup());

// Bestehende Tests prüfen auch die ausgeblendeten Funktionen; reduziert.test.tsx schaltet sie aus.
import { extras } from "../src/ui/features";
extras.on = true;

// Ohne eigenen Fetcher gibt es in Tests kein Netz (sonst sucht z. B. das Training die Steckbriefe auf localhost).
import { setFetcher } from "../src/data/packs";
setFetcher(async () => { throw new TypeError("Failed to fetch"); });
