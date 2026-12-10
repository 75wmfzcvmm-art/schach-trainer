import { estimateMinutes } from "../../core/config";
import { loadSettings, saveSettings } from "../../core/settings";
import { Button } from "./Button";

/** Auswahl beim ersten Start: wie viele Karten am Tag (später in den Einstellungen änderbar). */
export const GOAL_CHOICES = [
  { goal: 5, label: "Locker" },
  { goal: 10, label: "Normal" },
  { goal: 20, label: "Ehrgeizig" },
] as const;

export function DailyGoalChoice({ onChosen }: { onChosen: () => void }) {
  const choose = async (dailyGoal: number) => {
    await saveSettings({ ...(await loadSettings()), dailyGoal });
    onChosen();
  };
  return (
    <div class="stack goal-choice">
      {GOAL_CHOICES.map(({ goal, label }) => (
        <Button key={goal} variant={goal === 10 ? "primary" : "secondary"} size="lg" block onClick={() => void choose(goal)}>
          {`${label}: ${goal} Karten · ca. ${estimateMinutes(goal)} Min.`}
        </Button>
      ))}
    </div>
  );
}
