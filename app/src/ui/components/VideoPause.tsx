import { Shield } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { Button } from "./Button";
import { Konfetti } from "./Effekte";
import { Gambi, GAMBI_VIEWBOX, headTransform } from "./Gambi";

/**
 * Platzhalter für ein kurzes Video (15 s): Gambi tanzt, die Untertitel wechseln alle 3 s.
 * Später durch echte Belohnungswerbung ersetzen – Ablauf, Knöpfe und Belohnung bleiben gleich.
 */
export const VIDEO_SECONDS = 15;
const UNTERTITEL_SEKUNDEN = 3;
const UNTERTITEL = [
  "Gambi übt seinen Siegestanz …",
  "… und vergisst dabei die Rochade.",
  "Ein Springer springt. Gambi springt mit.",
  "Gleich geschafft.",
  "Sehr gut! Du hast dir einen Serienschutz verdient.",
];

export function VideoPause({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const [left, setLeft] = useState(VIDEO_SECONDS);

  // Ein Takt pro Sekunde; der Timer wird beim Unmount aufgeräumt.
  useEffect(() => {
    const timer = setInterval(() => setLeft(value => (value > 0 ? value - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  const fertig = left === 0;
  const untertitel = UNTERTITEL[Math.min(
    UNTERTITEL.length - 1,
    Math.floor((VIDEO_SECONDS - left) / UNTERTITEL_SEKUNDEN),
  )];

  if (fertig) {
    return (
      <div class="video-pause video-pause--fertig" role="dialog" aria-modal="true" aria-label="Video für Serienschutz">
        <Konfetti count={32} originX={(typeof window === "undefined" ? 390 : window.innerWidth) / 2} originY={(typeof window === "undefined" ? 780 : window.innerHeight) * 0.45} />
        <div class="video-pause__fertig">
          <Shield class="video-pause__schild" aria-hidden="true" />
          <h2>Serienschutz erhalten!</h2>
          <Button variant="primary" size="lg" onClick={onDone}>Super</Button>
        </div>
      </div>
    );
  }

  return (
    <div class="video-pause" role="dialog" aria-modal="true" aria-label="Video für Serienschutz">
      <div class="video-pause__kopf">
        <div class="video-pause__balken" role="progressbar" aria-label={left === 1 ? "Video: noch 1 Sekunde" : `Video: noch ${left} Sekunden`} aria-valuenow={VIDEO_SECONDS - left} aria-valuemin={0} aria-valuemax={VIDEO_SECONDS}>
          <div style={{ transform: `scaleX(${(VIDEO_SECONDS - left) / VIDEO_SECONDS})` }} />
        </div>
        <span class="video-pause__rest num">{left} s</span>
        <button type="button" class="video-pause__zu" onClick={onClose}>Schließen</button>
      </div>
      <div class="video-pause__buehne">
        <div class="video-pause__gambi">
          <Gambi mood="cheer" size={150} />
          <svg class="video-pause__brille" viewBox={GAMBI_VIEWBOX} aria-hidden="true">
            {/* Sonnenbrille im Profil: ein Glas über dem Auge, Bügel bis hinter die Backe */}
            <g transform={headTransform("cheer")}>
              <path d="M52 40L78 36" fill="none" stroke="#14233f" stroke-width="4" stroke-linecap="round" />
              <path d="M31 38C39 36 48 36 56 38C58 48 54 57 45 57C36 57 31 49 31 38Z" fill="#14233f" />
              <path d="M38 43l4 7" stroke="#fff" stroke-width="2.6" stroke-linecap="round" />
            </g>
          </svg>
        </div>
        <p class="video-pause__text" aria-live="polite">{untertitel}</p>
      </div>
      <p class="video-pause__hinweis">Platzhalter: Hier läuft später die Belohnungswerbung.</p>
    </div>
  );
}
