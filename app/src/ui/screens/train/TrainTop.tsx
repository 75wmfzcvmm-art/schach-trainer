import { X } from "lucide-preact";
import { BlitzZahl } from "../../components/Blitz";

/** Kopfzeile des Trainings: Beenden, Fortschritt, Serie, Kombo und Blitz-Guthaben. */
export function TrainTop({ onExit, progress, streakNow, streakNeeded, combo, showBalance, shown, balance, hop, gainKey }: {
  onExit: () => void;
  progress: { done: number; total: number };
  streakNow: number;
  streakNeeded: number;
  combo: number;
  showBalance: boolean;
  shown: number;
  balance: number;
  hop: number;
  gainKey: number;
}) {
  return (
    <div class="train__top">
      <button class="icon-btn" aria-label="Training beenden" onClick={onExit}><X /></button>
      <div class="session-bar" role="progressbar" aria-valuenow={progress.done} aria-valuemax={progress.total} aria-label={`${progress.done} von ${progress.total}`}>
        <div class="session-bar__fill" style={{ transform: `scaleX(${progress.done / Math.max(1, progress.total)})` }} />
      </div>
      {streakNeeded > 1 && (
        <span class="train__streak" role="img" aria-label={`${streakNow} von ${streakNeeded} in Folge richtig`}>
          {Array.from({ length: streakNeeded }, (_, i) => <i key={i} class={i < streakNow ? "on" : ""} />)}
        </span>
      )}
      {combo >= 2 && <span class="combo combo--on" role="img" aria-label={`${combo} in Folge`}>×{combo}</span>}
      {showBalance && <BlitzZahl n={shown} gesprochen={balance} label="Blitze Guthaben" class={`train__konto${hop > 0 ? " train__konto--neu" : ""}`} key={`k${gainKey}-${hop}`} />}
    </div>
  );
}
