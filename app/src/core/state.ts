import type { Card as FsrsCard } from "ts-fsrs";

export type Result = "correct" | "playable" | "wrong";
export type CardState = FsrsCard & { lastResult: Result; introduced: Date };
