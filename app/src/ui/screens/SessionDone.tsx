import { Trophy } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { say } from "../../core/voice";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { Confetti } from "../components/Confetti";
import { ProgressRing } from "../components/ProgressRing";
import { StreakFlame } from "../components/StreakFlame";

export interface SessionSummary {
  total: number; correct: number; ms: number; newlyMastered: number; streakBefore: number; streakAfter: number;
  /** Verdiente XP dieser Sitzung, Stufe danach und ob eine neue Stufe erreicht wurde. */
  xp?: number; level?: number; levelUp?: boolean;
}

/**
 * Choreografie des Abschlusses (ms ab Einblenden): Pokal → Titel → Gambi → Werte gestaffelt → Serie springt.
 * Die Abstände werden kürzer (Welle statt Takt). Der Knopf „Fertig“ ist von Anfang an da und bedienbar.
 */
export const DONE_TIMELINE = { trophy: 0, title: 110, coach: 190, text: 230, stats: [290, 360, 410], streak: 450, streakJump: 560, xp: 520 } as const;
const at = (ms: number) => ({ "--d": `${ms}ms` });

const fmtTime = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export function SessionDone({ summary, onClose }: { summary: SessionSummary; onClose: () => void }) {
  const [days, setDays] = useState(summary.streakBefore);
  const [cheer] = useState(() => say("session_done"));
  useEffect(() => {
    if (summary.streakAfter === summary.streakBefore) return;
    const t = setTimeout(() => setDays(summary.streakAfter), DONE_TIMELINE.streakJump);
    return () => clearTimeout(t);
  }, [summary]);
  const rate = summary.total ? summary.correct / summary.total : 0;
  return (
    <main class="screen screen--full done">
      {rate >= 0.5 && <Confetti />}
      <div class="done__trophy" style={at(DONE_TIMELINE.trophy)}><Trophy aria-hidden="true" /></div>
      <h1 class="title-xl done__title" style={at(DONE_TIMELINE.title)}>Sitzung geschafft!</h1>
      <div class="done__coach" style={at(DONE_TIMELINE.coach)}><Coach mood="cheer" text={cheer} /></div>
      <p class="muted done__text" style={at(DONE_TIMELINE.text)}>{rate >= 0.8 ? "Starke Leistung – die Muster sitzen." : rate >= 0.5 ? "Gut gemacht. Was hakt, kommt bald wieder." : "Dranbleiben – genau dafür ist das Training da."}</p>
      <div class="done__stats">
        <div class="done__stat" style={at(DONE_TIMELINE.stats[0])}>
          <ProgressRing value={rate} size={64} stroke={7} label="Trefferquote" text={`${Math.round(rate * 100)}%`} />
          <span class="faint">{summary.correct} von {summary.total} richtig</span>
        </div>
        <div class="done__stat" style={at(DONE_TIMELINE.stats[1])}><span class="done__big num">{fmtTime(summary.ms)}</span><span class="faint">Zeit</span></div>
        <div class="done__stat" style={at(DONE_TIMELINE.stats[2])}><span class="done__big num">{summary.newlyMastered}</span><span class="faint">neu gemeistert</span></div>
      </div>
      <div class={`done__streak ${days !== summary.streakBefore ? "done__streak--up" : ""}`} style={at(DONE_TIMELINE.streak)}><StreakFlame days={days} /><span class="muted">Tage in Folge</span></div>
      {!!summary.xp && (
        <div class="done__xp" style={at(DONE_TIMELINE.xp)} aria-label={`${summary.xp} XP verdient`}>
          <span class="chip chip--brass num">+{summary.xp} XP</span>
          {summary.levelUp && summary.level && <strong class="done__level">Stufe {summary.level} erreicht!</strong>}
        </div>
      )}
      <Button variant="primary" size="lg" block onClick={onClose}>Fertig</Button>
    </main>
  );
}
