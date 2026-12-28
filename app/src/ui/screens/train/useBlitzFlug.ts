import { useRef, useState } from "preact/hooks";
import type { Card } from "../../../core/types";
import type { BlitzPunkt } from "../../components/BlitzFlug";
import { blitzPunkte, reducedMotion } from "./helpers";

export type BlitzGain = { n: number; key: number; square?: string; from?: BlitzPunkt; to?: BlitzPunkt; base: number };

/** Blitz-Guthaben, Gutschrift und der Flug vom Brett zum Zähler. */
export function useBlitzFlug(initialBalance: number | undefined, creditFn: ((serie: number) => Promise<number>) | undefined, token: { current: number }) {
  const start = initialBalance ?? 0;
  /** Letzte Blitz-Gutschrift (key: neu abspielen), Guthaben oben und der gerade angezeigte Zählwert. */
  const [gain, setGain] = useState<BlitzGain | null>(null);
  const [balance, setBalance] = useState(start);
  const [shown, setShown] = useState(start);
  const balanceRef = useRef(start);
  const [hop, setHop] = useState(0);

  function credit(serie: number, square: string | undefined, side: Card["side"]) {
    if (!creditFn) return;
    const creditToken = token.current;
    void creditFn(serie).then(n => {
      if (n <= 0) return;
      // Schon zur nächsten Karte gewechselt: nur gutschreiben, kein Flug vom alten Feld.
      const stale = creditToken !== token.current;
      const alt = balanceRef.current;
      const neu = alt + n;
      balanceRef.current = neu;
      setBalance(neu);
      const punkte = reducedMotion() || stale ? null : blitzPunkte(square, side);
      setShown(alt);
      setHop(0);
      setGain(g => ({ n, key: (g?.key ?? 0) + 1, square, from: punkte?.from, to: punkte?.to, base: alt }));
      if (!punkte) setShown(neu);
    }, () => undefined);
  }

  /** Laufenden Flug beenden, der Zähler steht sofort richtig (sonst flöge er nach „Letzte Karte“ noch einmal). */
  function settle() {
    setGain(null);
    setShown(balanceRef.current);
  }

  return { settle, gain, balance, shown, hop, setShown, setHop, credit };
}
