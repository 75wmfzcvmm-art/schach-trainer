import { Trophy } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { say } from "../../core/voice";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { Confetti } from "../components/Confetti";
import { ProgressRing } from "../components/ProgressRing";
import { StreakFlame } from "../components/StreakFlame";

export interface SessionSummary { total: number; correct: number; ms: number; newlyMastered: number; streakBefore: number; streakAfter: number }

const fmtTime = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export function SessionDone({ summary, onClose }: { summary: SessionSummary; onClose: () => void }) {
  const [days, setDays] = useState(summary.streakBefore);
  const [cheer] = useState(() => say("session_done"));
  useEffect(() => {
    if (summary.streakAfter === summary.streakBefore) return;
    const t = setTimeout(() => setDays(summary.streakAfter), 700);
    return () => clearTimeout(t);
  }, [summary]);
  const rate = summary.total ? summary.correct / summary.total : 0;
  return (
    <main class="screen screen--full done">
      {rate >= 0.5 && <Confetti />}
      <div class="done__trophy"><Trophy aria-hidden="true" /></div>
      <h1 class="title-xl">Sitzung geschafft!</h1>
      <Coach mood="cheer" text={cheer} />
      <p class="muted">{rate >= 0.8 ? "Starke Leistung – die Muster sitzen." : rate >= 0.5 ? "Gut gemacht. Was hakt, kommt bald wieder." : "Dranbleiben – genau dafür ist das Training da."}</p>
      <div class="done__stats">
        <div class="done__stat">
          <ProgressRing value={rate} size={64} stroke={7} label="Trefferquote" text={`${Math.round(rate * 100)}%`} />
          <span class="faint">{summary.correct} von {summary.total} richtig</span>
        </div>
        <div class="done__stat"><span class="done__big num">{fmtTime(summary.ms)}</span><span class="faint">Zeit</span></div>
        <div class="done__stat"><span class="done__big num">{summary.newlyMastered}</span><span class="faint">neu gemeistert</span></div>
      </div>
      <div class={`done__streak ${days !== summary.streakBefore ? "done__streak--up" : ""}`}><StreakFlame days={days} /><span class="muted">Tage in Folge</span></div>
      <Button variant="primary" size="lg" block onClick={onClose}>Fertig</Button>
    </main>
  );
}
