/** Tagesaufgaben auf „Heute“: drei kleine Ziele mit Blitz-Belohnung. */
import { useRef, useState } from "preact/hooks";
import { Check } from "lucide-preact";
import { questText, type QuestDay } from "../../core/quests";
import { BlitzIcon } from "./Blitz";
import { Button } from "./Button";

export function Tagesaufgaben({ quests, onClaim }: { quests: QuestDay; onClaim?: (index: number) => void | Promise<void> }) {
  const [plopp, setPlopp] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const claim = (index: number) => {
    setPlopp(index);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPlopp(p => (p === index ? null : p)), 600);
    void onClaim?.(index);
  };

  return (
    <section class="panel stack tagesaufgaben" aria-labelledby="tagesaufgaben-titel">
      <h2 id="tagesaufgaben-titel" class="title-md">Tagesaufgaben</h2>
      <ul class="tagesaufgaben__liste">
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
    </section>
  );
}
