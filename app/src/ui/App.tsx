import { useEffect, useState } from "preact/hooks";
import { TabBar } from "./components/TabBar";
import { ToastHost } from "./components/Feedback";
import { currentView, navigate } from "./router";
import { Kit } from "./screens/Kit";
import { Onboarding, shouldOnboard } from "./screens/Onboarding";
import { OpeningsScreen } from "./screens/Openings";

function Placeholder({ title }: { title: string }) {
  return <main class="screen"><h1 class="title-xl">{title}</h1></main>;
}

export function App() {
  const view = currentView.value;
  const [onboard, setOnboard] = useState<boolean | null>(null);
  useEffect(() => { shouldOnboard().then(setOnboard, () => setOnboard(false)); }, []);
  if (onboard === null) return <div class="app" />;
  if (onboard && view !== "kit") return <div class="app"><Onboarding onDone={() => { setOnboard(false); navigate("home"); }} /><ToastHost /></div>;
  return (
    <div class="app">
      {view === "kit" && import.meta.env.DEV ? <Kit />
        : view === "openings" ? <OpeningsScreen />
          : view === "analyse" ? <Placeholder title="Analyse" />
            : view === "settings" ? <Placeholder title="Einstellungen" />
              : <Placeholder title="Heute" />}
      {view !== "train" && <TabBar current={view} onSelect={navigate} />}
      <ToastHost />
    </div>
  );
}
