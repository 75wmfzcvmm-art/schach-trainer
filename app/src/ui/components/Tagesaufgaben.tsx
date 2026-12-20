/** Tagesaufgaben auf „Heute“: drei kleine Ziele mit Blitz-Belohnung. */
import { useRef, useState } from "preact/hooks";
import { Check } from "lucide-preact";
import { questText, type QuestDay } from "../../core/quests";
import { BlitzIcon } from "./Blitz";
import { Button } from "./Button";

const RING_R = 9;
const RING_U = 2 * Math.PI * RING_R;

export function Tagesaufgaben({ quests, onClaim }: { quests: QuestDay; onClaim?: (index: number) => void | Promise<void> }) {
  const [plopp, setPlopp] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [offen, setOffen] = useState(() => quests.quests.some(q => q.progress >= q.n && !q.claimed));

  const claim = (index: number) => {
    setPlopp(index);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPlopp(p => (p === index ? null : p)), 600);
    void onClaim?.(index);
  };

  const gesamt = quests.quests.length;
  const erledigt = quests.quests.filter(q => q.progress >= q.n).length;

  return (
    <section class="panel tagesaufgaben tagesaufgaben--kompakt" aria-label="Heute noch">
      <button
        type="button"
        class="tagesaufgaben__kopf"
        aria-expanded={offen}
        aria-controls="tagesaufgaben-liste"
        onClick={() => setOffen(o => !o)}
      >
        <span class="tagesaufgaben__titel">Heute noch</span>
        <span class="tagesaufgaben__kreise" aria-hidden="true">
          {quests.quests.map(q => {
            const done = q.progress >= q.n;
            const anteil = Math.max(0, Math.min(1, q.progress / q.n));
            return (
              <span key={q.kind} class={`tageskreis${q.claimed ? " tageskreis--fertig" : done ? " tageskreis--bereit" : ""}`}>
                <svg class="tageskreis__ring-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <circle class="tageskreis__spur" cx="12" cy="12" r={RING_R} />
                  <circle
                    class="tageskreis__ring"
                    cx="12"
                    cy="12"
                    r={RING_R}
                    stroke-dasharray={RING_U}
                    stroke-dashoffset={RING_U * (1 - anteil)}
                  />
                </svg>
                {q.claimed
                  ? <Check class="tageskreis__haken" aria-hidden="true" />
                  : done ? <span class="tageskreis__punkt" /> : null}
              </span>
            );
          })}
        </span>
        <span class="tagesaufgaben__zahl num">{erledigt} von {gesamt}</span>
      </button>

      {offen && (
        <ul id="tagesaufgaben-liste" class="tagesaufgaben__liste">
          {quests.quests.map((q, i) => {
            const done = q.progress >= q.n;
            const shown = Math.min(q.progress, q.n);
            return (
              <li key={q.kind} class={`tagesaufgabe${done ? " tagesaufgabe--fertig" : ""}${plopp === i ? " tagesaufgabe--plopp" : ""}`}>
                <div class="tagesaufgabe__kopf">
                  <span class="tagesaufgabe__text">{questText(q)}</span>
                  <span class="tagesaufgabe__lohn num" role="img" aria-label={`Belohnung: ${q.reward} Blitze`}>
                    <BlitzIcon />{q.reward}
                  </span>
                </div>
                <div class="tagesaufgabe__zeile">
                  <div class="tagesaufgabe__bar" role="progressbar" aria-label={`${questText(q)}: ${shown} von ${q.n}`} aria-valuenow={shown} aria-valuemax={q.n}>
                    <div style={{ transform: `scaleX(${Math.min(1, q.progress / q.n)})` }} />
                  </div>
                  <span class="tagesaufgabe__count num">{shown}/{q.n}</span>
                  {q.claimed ? (
                    <span class="tagesaufgabe__haken" role="img" aria-label="Abgeholt"><Check aria-hidden="true" /></span>
                  ) : done ? (
                    <Button variant="primary" size="sm" onClick={() => claim(i)}>Abholen</Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
