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
  /** Bewertungsfrage von Apple. Ob sie erscheint, entscheidet das iPhone (höchstens dreimal im Jahr). */
  askReview(): void;
  /** „Mit Apple anmelden“ des iPhones. `nonce` landet als Prüfsumme in der Antwort von Apple. Wirft „login_cancelled“. */
  appleLogin(nonce: string): Promise<{ idToken: string; code: string }>;
  /** Anmeldeseite im sicheren Systemfenster öffnen (Google erlaubt keine eingebetteten Webseiten); liefert die Rückkehradresse. */
  webLogin(url: string): Promise<string>;
  /** Schlüsselbund des iPhones für die Zugangsschlüssel. */
  vault: { get(): Promise<string | null>; set(value: string | null): Promise<void> };
}

/** Adresse der Web-App, für Links, die andere Leute öffnen sollen. */
export const WEB_APP = "https://75wmfzcvmm-art.github.io/schach-trainer/";

let impl: Native | null = null;
export const setNative = (n: Native | null): void => { impl = n; };
/** Läuft Zugzy als iPhone-App? Dann die Geräte-Funktionen, sonst null. */
export const native = (): Native | null => impl;
