import { Play } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { setSoundEnabled } from "../core/audio";
import { loadSettings } from "../core/settings";
import { Button } from "./components/Button";
import { ToastHost } from "./components/Feedback";
import { TabBar } from "./components/TabBar";
import { currentView, navigate } from "./router";
import { Kit } from "./screens/Kit";
import { Onboarding, shouldOnboard } from "./screens/Onboarding";
import { OpeningsScreen } from "./screens/Openings";
import { SessionDone } from "./screens/SessionDone";
import { Train, type TrainDeps } from "./screens/Train";
import { lastSummary, startTraining, trainCards, trainDeps } from "./training";

function Placeholder({ title }: { title: string }) {
  return <main class="screen"><h1 class="title-xl">{title}</h1>
    {title === "Heute" && <Button variant="primary" size="lg" block icon={<Play />} onClick={() => void startTraining()}>Training starten</Button>}</main>;
}

function TrainScreen() {
  const [deps, setDeps] = useState<TrainDeps | null>(null);
  useEffect(() => { trainDeps().then(setDeps); }, []);
  const cards = trainCards.value;
  useEffect(() => { if (!cards) navigate("home"); }, [cards]);
  return cards && deps ? <Train cards={cards} deps={deps} /> : <main class="screen screen--full" />;
}

export function App() {
  const view = currentView.value;
  const [onboard, setOnboard] = useState<boolean | null>(null);
  useEffect(() => {
    shouldOnboard().then(setOnboard, () => setOnboard(false));
    loadSettings().then(s => setSoundEnabled(s.sound));
  }, []);
  if (onboard === null) return <div class="app" />;
  if (onboard && view !== "kit") return <div class="app"><Onboarding onDone={() => { setOnboard(false); navigate("home"); }} /><ToastHost /></div>;
  const tabbed = view !== "train" && view !== "done";
  return (
    <div class="app">
      {view === "kit" && import.meta.env.DEV ? <Kit />
        : view === "train" ? <TrainScreen />
          : view === "done" && lastSummary.value ? <SessionDone summary={lastSummary.value} onClose={() => navigate("home")} />
            : view === "openings" ? <OpeningsScreen />
              : view === "analyse" ? <Placeholder title="Analyse" />
                : view === "settings" ? <Placeholder title="Einstellungen" />
                  : <Placeholder title="Heute" />}
      {tabbed && <TabBar current={view} onSelect={navigate} />}
      <ToastHost />
    </div>
  );
}
