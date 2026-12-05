import { useEffect, useState } from "preact/hooks";
import { setSoundEnabled } from "../core/audio";
import { loadSettings } from "../core/settings";
import { KnightIcon } from "./components/Coach";
import { ToastHost } from "./components/Feedback";
import { TabBar } from "./components/TabBar";
import { currentView, navigate } from "./router";
import { AnalyseScreen } from "./screens/Analyse";
import { HomeScreen } from "./screens/Home";
import { Kit } from "./screens/Kit";
import { Onboarding, shouldOnboard } from "./screens/Onboarding";
import { OpeningsScreen } from "./screens/Openings";
import { SessionDone } from "./screens/SessionDone";
import { SettingsScreen } from "./screens/Settings";
import { Train, type TrainDeps } from "./screens/Train";
import { ErrorBoundary } from "./ErrorBoundary";
import { UpdateBanner } from "./components/UpdateBanner";
import { startup } from "./startup";
import { applyUpdate, needRefresh } from "./update";
import { lastSummary, trainCards, trainDeps } from "./training";

function TrainScreen() {
  const [deps, setDeps] = useState<TrainDeps | null>(null);
  useEffect(() => { trainDeps().then(setDeps); }, []);
  const cards = trainCards.value;
  useEffect(() => { if (!cards) navigate("home"); }, [cards]);
  return cards && deps ? <Train cards={cards} deps={deps} /> : <main class="screen screen--full" />;
}

function Shell() {
  const view = currentView.value;
  const [onboard, setOnboard] = useState<boolean | null>(null);
  useEffect(() => {
    startup().then(shouldOnboard).then(setOnboard, () => setOnboard(false));
    loadSettings().then(s => setSoundEnabled(s.sound));
  }, []);
  if (onboard === null) return (
    <div class="app splash" aria-busy="true">
      <div class="coach__avatar"><KnightIcon /></div>
      <span class="muted">Lade …</span>
      <ToastHost />
    </div>
  );
  if (onboard && view !== "kit") return <div class="app"><Onboarding onDone={() => { setOnboard(false); navigate("home"); }} /><ToastHost /></div>;
  const tabbed = view !== "train" && view !== "done";
  return (
    <div class="app">
      {view === "kit" && import.meta.env.DEV ? <Kit />
        : view === "train" ? <TrainScreen />
          : view === "done" && lastSummary.value ? <SessionDone summary={lastSummary.value} onClose={() => navigate("home")} />
            : view === "openings" ? <OpeningsScreen />
              : view === "analyse" ? <AnalyseScreen />
                : view === "settings" ? <SettingsScreen />
                  : <HomeScreen />}
      {tabbed && <TabBar current={view} onSelect={navigate} />}
      <ToastHost />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <Shell />
      <UpdateBanner needRefresh={needRefresh.value} onUpdate={() => void applyUpdate()} />
    </ErrorBoundary>
  );
}
