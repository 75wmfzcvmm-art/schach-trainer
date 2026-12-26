/** Herausforderungen unter Freunden: alles steckt im Hash, ohne Server und ohne persönliche Daten. */
import { native, WEB_APP } from "./native";

export interface ChallengeResult {
  /** Versuche insgesamt (Fehler + 1). */
  tries: number;
  /** Gebrauchte Sekunden. */
  seconds: number;
}

export interface Challenge {
  cardId: string;
  tries?: number;
  seconds?: number;
}

/** Karten-IDs bestehen nur aus Buchstaben, Ziffern, Binde- und Unterstrich. */
const CARD_ID = /^[A-Za-z0-9_-]+$/;
/** Ergebnis-Zahlen: ganze Zahlen von 0 bis 999. */
const COUNT = /^\d{1,3}$/;

/** Link auf eine Karte, wahlweise mit dem eigenen Ergebnis; nur Karten-ID und Zahlen, nie Name oder Konto. */
export function challengeLink(cardId: string, result?: ChallengeResult): string {
  // Aus der iPhone-App heraus auf die Web-App verweisen: capacitor://localhost kann sonst niemand öffnen.
  const base = `${native() ? WEB_APP : location.origin + location.pathname}#/challenge/${encodeURIComponent(cardId)}`;
  return result ? `${base}?t=${result.tries}&s=${result.seconds}` : base;
}

/** Liest eine Herausforderung aus dem Hash (#/challenge/<id>?t=…&s=…); alles Unerwartete ergibt null. */
export function parseChallenge(hash: string): Challenge | null {
  const path = hash.replace(/^#/, "").replace(/^\//, "");
  if (!path.startsWith("challenge/")) return null;
  const [rawId, query = ""] = path.slice("challenge/".length).split("?");
  // Bewusst roh geprüft (nicht dekodiert): kodierte Schrägstriche oder Leerzeichen fallen so durch.
  if (!CARD_ID.test(rawId)) return null;
  const params = new URLSearchParams(query);
  const tries = count(params.get("t"));
  const seconds = count(params.get("s"));
  return {
    cardId: rawId,
    ...(tries !== undefined ? { tries } : {}),
    ...(seconds !== undefined ? { seconds } : {}),
  };
}

function count(value: string | null): number | undefined {
  if (value === null || !COUNT.test(value)) return undefined;
  return Number(value);
}
