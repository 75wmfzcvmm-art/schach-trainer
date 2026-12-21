import "fake-indexeddb/auto";
import { cleanup } from "@testing-library/preact";
import { afterEach } from "vitest";

afterEach(() => cleanup());

// Bestehende Tests prüfen auch die ausgeblendeten Funktionen; reduziert.test.tsx schaltet sie aus.
import { extras } from "../src/ui/features";
extras.on = true;
