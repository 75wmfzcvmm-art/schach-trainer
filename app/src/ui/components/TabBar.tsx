import { BookOpen, ChartLine, House, Settings, Trophy } from "lucide-preact";
import { leaderboardEnabled } from "../../core/leaderboard";
import type { View } from "../router";
import { extras } from "../features";

const TABS: { view: View; label: string; Icon: typeof House }[] = [
  { view: "home", label: "Heute", Icon: House },
  { view: "openings", label: "Eröffnungen", Icon: BookOpen },
  { view: "analyse", label: "Analyse", Icon: ChartLine },
  { view: "ranking", label: "Rangliste", Icon: Trophy },
  { view: "settings", label: "Einstellungen", Icon: Settings },
];

/** Der Reiter „Rangliste“ erscheint nur, wenn die Rangliste eingerichtet ist (VITE_SUPABASE_*). */
export function TabBar({ current, onSelect }: { current: View; onSelect: (v: View) => void }) {
  const tabs = TABS
    .filter(t => extras.on || t.view !== "settings")
    .map(t => (!extras.on && t.view === "analyse" ? { ...t, label: "Meine Partien" } : t))
    .filter(t => t.view !== "ranking" || leaderboardEnabled());
  return (
    <nav class={`tabbar ${tabs.length === 5 ? "tabbar--5" : tabs.length === 3 ? "tabbar--3" : ""}`} aria-label="Hauptmenü">
      {tabs.map(({ view, label, Icon }) => (
        <button key={view} class="tab" data-guide={`tab-${view}`} aria-current={current === view ? "page" : undefined} onClick={() => onSelect(view)}>
          <Icon aria-hidden="true" strokeWidth={2.2} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
