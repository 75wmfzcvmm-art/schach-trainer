import { TabBar } from "./components/TabBar";
import { ToastHost } from "./components/Feedback";
import { currentView, navigate } from "./router";
import { Kit } from "./screens/Kit";

function Placeholder({ title }: { title: string }) {
  return <main class="screen"><h1 class="title-xl">{title}</h1></main>;
}

export function App() {
  const view = currentView.value;
  return (
    <div class="app">
      {view === "kit" && import.meta.env.DEV ? <Kit />
        : view === "openings" ? <Placeholder title="Eröffnungen" />
          : view === "analyse" ? <Placeholder title="Analyse" />
            : view === "settings" ? <Placeholder title="Einstellungen" />
              : <Placeholder title="Heute" />}
      {view !== "train" && <TabBar current={view} onSelect={navigate} />}
      <ToastHost />
    </div>
  );
}
