import { MASTERED_STABILITY_DAYS } from "./config";
import type { CardState } from "./state";

export const isMastered = (s?: CardState) => !!s && s.stability >= MASTERED_STABILITY_DAYS;
