import { MINUTE_CHOICES, planFor, type Minutes } from "../../core/plan";
import { loadSettings, saveSettings } from "../../core/settings";
import { Button } from "./Button";

const LABELS: Record<Minutes, string> = { 5: "5 Minuten, locker", 10: "10 Minuten, normal", 15: "15 Minuten, ehrgeizig" };

export function MinutesChoice({ onChosen }: { onChosen: () => void }) {
  const choose = async (minutes: Minutes) => {
    await saveSettings({ ...(await loadSettings()), ...planFor(minutes) });
    onChosen();
  };
  return (
    <div class="stack">
      {MINUTE_CHOICES.map(minutes => <Button key={minutes} variant={minutes === 10 ? "primary" : "secondary"} size="lg" block onClick={() => void choose(minutes)}>{LABELS[minutes]}</Button>)}
      <p class="muted">Am besten jeden Tag, dann bleibt es hängen.</p>
    </div>
  );
}
