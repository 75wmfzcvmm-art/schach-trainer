/** Wochenrückblick-Karte: Titel, Tagespunkte, große animierte Zahlen, Vergleich, stärkste Eröffnung. */
import { useEffect, useRef, useState } from "preact/hooks";
import { type WeekReview } from "../../core/weekReview";
import { ruhig } from "./Blitz";

interface WochenrueckblickProps {
  review: WeekReview;
}

function vergleichssatz(review: WeekReview): string {
  const diff = review.trainingTage - review.trainingTageVorwoche;
  if (diff > 0) return `${diff} Tag${diff === 1 ? "" : "e"} mehr als letzte Woche – stark!`;
  if (diff === 0) return "Gleich viel wie letzte Woche.";
  return "Letzte Woche warst du fleißiger – hol's dir zurück!";
}

/** Eine Zahl, die beim Erscheinen in 600 ms hochzählt (bei reduced-motion sofort). */
function Zaehler({ ziel }: { ziel: number }) {
  const [wert, setWert] = useState(0);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    if (ruhig()) {
      setWert(ziel);
      return;
    }
    const start = performance.now();
    const tick = (zeit: number) => {
      const fortschritt = Math.min(1, (zeit - start) / 600);
      setWert(Math.round(ziel * fortschritt));
      if (fortschritt < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [ziel]);
  return wert;
}

export function Wochenrueckblick({ review }: WochenrueckblickProps) {
  const vergleich = vergleichssatz(review);
  return (
    <section class="panel woche" aria-label="Wochenrückblick">
      <div class="woche__kopf">
        <h2 class="woche__titel">Deine Woche</h2>
      </div>

      <div class="woche__tage" aria-label="Tage der Woche, gefüllt = trainiert">
        {review.tage.map(tag => (
          <div key={tag.key} class="woche__tag">
            <span
              class={`woche__punkt${tag.trainiert ? " woche__punkt--trainiert" : ""}`}
              aria-label={`${tag.label}: ${tag.trainiert ? "trainiert" : "nicht trainiert"}`}
              role="img"
            />
            <span class="woche__tag-label">{tag.label}</span>
          </div>
        ))}
      </div>

      <div class="woche__zahlen">
        <div class="woche__zahl">
          <span class="woche__zahl-label">Karten gelöst</span>
          <span class="woche__zahl-wert"><Zaehler ziel={review.geloest} /></span>
        </div>
        <div class="woche__zahl">
          <span class="woche__zahl-label">Neu gemeistert</span>
          <span class="woche__zahl-wert"><Zaehler ziel={review.neuGemeistert} /></span>
        </div>
        <div class="woche__zahl">
          <span class="woche__zahl-label">Blitze gesammelt</span>
          <span class="woche__zahl-wert"><Zaehler ziel={review.blitze} /></span>
        </div>
      </div>

      <p class="woche__vergleich">{vergleich}</p>

      {review.staerksteEroeffnung && (
        <p class="woche__eroeffnung">Stärkste Eröffnung: <strong>{review.staerksteEroeffnung}</strong></p>
      )}
    </section>
  );
}
