import { useEffect, useRef, useState } from "preact/hooks";
import { playSound } from "../../core/audio";
import { haptic } from "../../core/haptics";
import { ruhig } from "./Blitz";
import { Band, Funken, Schein, SerienSiegel, SerienZahl } from "./FeierBild";

/** Wartezeit nach dem Lösen: erst der goldene Ring am Feld. */
export const FEIER_PAUSE_MS = 180;
/** Start der Zahl, Aufschlag der Zahl, Abflug zum Zähler, Flugdauer (ms ab Erscheinen). */
const ZAHL_MS = 110, SCHLAG_MS = ZAHL_MS + 170, ABFLUG_MS = 1250, FLUG_MS = 380;
/** Vom Lösen bis zum Aufschlag: dann pulsiert auch der Rahmen ums Brett. */
export const SERIE_SCHLAG_MS = FEIER_PAUSE_MS + SCHLAG_MS;
/** Ganze Feier ab dem Lösen. */
export const SERIE_MS = FEIER_PAUSE_MS + ABFLUG_MS + FLUG_MS;

/**
 * 5, 10, 15 … Karten in Folge: Siegel und Zahl schlagen auf dem Brett ein und fliegen am Ende zum Zähler „×N“ oben.
 * Größer ab 10 (Strahlen) und ab 20 (mehr Funken). `oben`: Platz für die Sterne in der unteren Bretthälfte.
 */
export function SerieFeier({ serie, oben = false, delay = 0, onDone }: { serie: number; oben?: boolean; /** Zusätzliche Wartezeit, z. B. bis die Falle zugeschnappt ist. */ delay?: number; onDone?: () => void }) {
  const [da, setDa] = useState(false);
  const buehne = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const zaehler = () => document.querySelector<HTMLElement>(".train__top .combo");
    const uhren = [
      setTimeout(() => setDa(true), delay + FEIER_PAUSE_MS),
      setTimeout(() => { playSound("serie"); haptic("success"); }, delay + SERIE_SCHLAG_MS),
      // Ziel erst kurz vor dem Abflug messen: das Siegel kann inzwischen nach oben gerückt sein.
      setTimeout(() => {
        const b = buehne.current?.getBoundingClientRect(), z = zaehler()?.getBoundingClientRect();
        if (!b?.width || !z?.width || ruhig()) return;
        const el = buehne.current!, mass = b.width / (el.offsetWidth || b.width); // verkleinerte Bühne: Weg umrechnen
        el.style.setProperty("--zu-x", `${((z.left + z.width / 2 - b.left - b.width / 2) / mass).toFixed(1)}px`);
        el.style.setProperty("--zu-y", `${((z.top + z.height / 2 - b.top - b.height / 2) / mass).toFixed(1)}px`);
      }, delay + FEIER_PAUSE_MS + ABFLUG_MS - 40),
      setTimeout(() => {
        const z = zaehler();
        if (z && !ruhig() && typeof z.animate === "function") z.animate([{ transform: "scale(1.7)" }, { transform: "scale(1.02)", offset: 0.6 }, { transform: "scale(1.15)" }], { duration: 320, easing: "ease-out" });
        onDone?.();
      }, delay + SERIE_MS),
    ];
    return () => uhren.forEach(clearTimeout);
  }, []);
  return (
    <div class={`feier serie-feier${oben ? " feier--oben" : ""}`} aria-hidden="true"
      style={{ "--ende": `${ABFLUG_MS}ms`, "--flug": `${FLUG_MS}ms`, "--dauer": `${ABFLUG_MS + FLUG_MS}ms` } as Record<string, string>}>
      {da && (
        <div class="feier__alles">
          <span class="feier__dunkel" />
          <div class="feier__buehne serie-feier__buehne" ref={buehne}>
            <span class="serie-feier__bleibt"><span class="feier__licht" style={{ "--ab": `${SCHLAG_MS}ms` } as Record<string, string>}><Schein strahlen={serie >= 10} /></span></span>
            <Funken anzahl={serie >= 20 ? 20 : serie >= 10 ? 16 : 12} ab={SCHLAG_MS} weite={72} />
            <span class="serie-feier__flug">
              <span class="serie-feier__siegel"><SerienSiegel /></span>
              <span class="serie-feier__zahl feier__schlag" style={{ "--ab": `${ZAHL_MS}ms` } as Record<string, string>}><SerienZahl serie={serie} /></span>
            </span>
            <span class="serie-feier__bleibt"><span class="feier__band" style={{ "--ab": `${SCHLAG_MS + 50}ms` } as Record<string, string>}><Band>Serie</Band></span></span>
          </div>
        </div>
      )}
    </div>
  );
}
