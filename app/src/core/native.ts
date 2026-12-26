/**
 * Brücke zur iPhone-App (Capacitor). In der Web-App ist sie leer und `native()` liefert null.
 * Die Umsetzung steht in src/native/ios.ts und wird nur im iPhone-Build geladen (main.tsx).
 */
import type { HapticKind } from "./haptics";

export interface Native {
  haptic(kind: HapticKind): void;
  /** Tägliche Mitteilung zur Uhrzeit HH:MM. false = Mitteilungen sind für Zugzy nicht erlaubt. */
  setReminder(time: string): Promise<boolean>;
  clearReminder(): Promise<void>;
}

/** Adresse der Web-App, für Links, die andere Leute öffnen sollen. */
export const WEB_APP = "https://75wmfzcvmm-art.github.io/schach-trainer/";

let impl: Native | null = null;
export const setNative = (n: Native | null): void => { impl = n; };
/** Läuft Zugzy als iPhone-App? Dann die Geräte-Funktionen, sonst null. */
export const native = (): Native | null => impl;
