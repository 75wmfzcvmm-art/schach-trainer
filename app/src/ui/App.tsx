import { useEffect, useState } from "preact/hooks";
import { setSoundEnabled } from "../core/audio";
import { setVoiceEnabled } from "../core/voice";
import { loadSettings } from "../core/settings";
import { leaderboardEnabled } from "../core/leaderboard";
import { Gambi } from "./components/Gambi";
import { ToastHost } from "./components/Feedback";
import { TabBar } from "./components/TabBar";
import { currentView, navigate } from "./router";
import { AnalyseScreen } from "./screens/Analyse";
import { ChallengeScreen } from "./screens/Challenge";
import { HomeScreen } from "./screens/Home";
import { JourneyScreen } from "./screens/Journey";
import { BasicsScreen } from "./screens/Basics";
import { Kit } from "./screens/Kit";
import { Onboarding, shouldOnboard } from "./screens/Onboarding";
import { OpeningsScreen } from "./screens/Openings";
import { RankingScreen } from "./screens/Ranking";
import { SessionDone } from "./screens/SessionDone";
import { ProgressScreen } from "./screens/Progress";
import { SettingsScreen } from "./screens/Settings";
import { AlbumScreen } from "./screens/Album";
import { ShopScreen } from "./screens/Shop";
import { Train, type TrainDeps } from "./screens/Train";
import { ErrorBoundary } from "./ErrorBoundary";
import { UpdateBanner } from "./components/UpdateBanner";
import { startup } from "./startup";
import { applyUpdate, needRefresh } from "./update";
import { syncedIn } from "../core/sync";
import { lastSummary, lastWays, learnMore, startTraining, trainCards, trainDeps } from "./training";
import { getStates } from "../data/db";

const loadLastWays = async () => lastWays.value;
import { sammlung, visibleView } from "./features";
import { ErfolgFeier } from "./components/ErfolgFeier";
import { Guide } from "./components/Guide";
import { FehlerFenster } from "./components/FehlerFenster";
import { neueErfolge } from "./components/ErfolgFeier";
import { closeGuide, guideArt, guideFirstVisit, guideOpen } from "./guide";

function TrainScreen() {
  const [deps, setDeps] = useState<TrainDeps | null>(null);
  useEffect(() => { trainDeps().then(setDeps); }, []);
  const cards = trainCards.value;
  useEffect(() => { if (!cards) navigate("home"); }, [cards]);
  return cards && deps ? <Train cards={cards} deps={deps} /> : <main class="screen screen--full" />;
}

function Shell() {
  const view = visibleView(currentView.value);
  const [onboard, setOnboard] = useState<boolean | null>(null);
  useEffect(() => {
    startup()
      .then(shouldOnboard)
      .then(setOnboard, () => setOnboard(false));
    loadSettings().then(s => { setSoundEnabled(s.sound); setVoiceEnabled(s.sound, s.gambiVoice); });
  }, []);
  // Erster Besuch einer Seite: Gambi erklärt sie kurz
  useEffect(() => {
    if (onboard !== false) return;
    if (guideOpen.value && guideArt.value === "seite") closeGuide();   // Zurück-Taste, während ein Kapitel offen ist
    void guideFirstVisit(view).catch(() => undefined);
  }, [view, onboard]);
  if (onboard === null) return (
    <div class="app splash" aria-busy="true">
      <div class="coach__avatar"><Gambi mood="happy" size={88} /></div>
      <span class="muted">Lade …</span>
      <ToastHost />
    </div>
  );
  if (onboard && view !== "kit") return <div class="app"><Onboarding onDone={() => {
    // Neue starten gleich die erste Runde; „Heute“ mit seinen Hinweisen kommt danach. Wer schon Lernstand hat, landet auf „Heute“.
    navigate("home");
    void getStates().then(async states => { if (!states.size) await startTraining(); }).catch(() => undefined).finally(() => setOnboard(false));
  }} /><ToastHost /></div>;
  const tabbed = view !== "train" && view !== "done" && view !== "journey";
  return (
    <div class="app">
      {view === "kit" && import.meta.env.DEV ? <Kit />
        : view === "train" ? <TrainScreen />
          : view === "done" && lastSummary.value ? <SessionDone summary={lastSummary.value} onClose={() => navigate("home")} onMore={learnMore} loadWays={loadLastWays} />
            : view === "openings" ? <OpeningsScreen />
              : view === "analyse" ? <AnalyseScreen />
                : view === "ranking" && leaderboardEnabled() ? <RankingScreen />
                : view === "settings" ? <SettingsScreen />
                  : view === "basics" ? <BasicsScreen />
                  : view === "album" ? <AlbumScreen />
                  : view === "shop" ? <ShopScreen />
                  : view === "challenge" ? <ChallengeScreen />
                : view === "progress" ? <ProgressScreen />
                : view === "journey" ? <JourneyScreen />
                  : <HomeScreen key={syncedIn.value} />}
      {tabbed && <TabBar current={view} onSelect={navigate} />}
      {/* Anleitung über allen Seiten, damit sie sie nacheinander öffnen kann; Feiern erst danach */}
      {guideOpen.value && <Guide onClose={closeGuide} />}
      {sammlung.on && !guideOpen.value && <ErfolgFeier />}
      {/* Erst auf „Heute“, nie mitten in einer Runde oder über einer Feier */}
      {view === "home" && !guideOpen.value && !neueErfolge.value.length && <FehlerFenster />}
      <ToastHost />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <Shell />
      {/* nicht mitten im Training: der Hinweis läge über der Kopfzeile, und Neuladen bricht die Runde ab */}
      <UpdateBanner needRefresh={needRefresh.value && currentView.value !== "train"} onUpdate={() => void applyUpdate()} />
    </ErrorBoundary>
  );
}
