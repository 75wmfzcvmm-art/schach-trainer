import { BookOpen, ChartLine, House, Settings } from "lucide-preact";
import type { View } from "../router";

const TABS: { view: View; label: string; Icon: typeof House }[] = [
  { view: "home", label: "Heute", Icon: House },
  { view: "openings", label: "Eröffnungen", Icon: BookOpen },
  { view: "analyse", label: "Analyse", Icon: ChartLine },
  { view: "settings", label: "Einstellungen", Icon: Settings },
];

export function TabBar({ current, onSelect }: { current: View; onSelect: (v: View) => void }) {
  return (
    <nav class="tabbar" aria-label="Hauptmenü">
      {TABS.map(({ view, label, Icon }) => (
        <button key={view} class="tab" aria-current={current === view ? "page" : undefined} onClick={() => onSelect(view)}>
          <Icon aria-hidden="true" strokeWidth={2.2} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
