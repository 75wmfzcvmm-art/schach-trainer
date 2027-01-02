import "@fontsource-variable/nunito";
import "./ui/theme/pieces.css";
import "./ui/theme/tokens.css";
import "./ui/theme/base.css";
import "./ui/theme/screens.css";
import "./ui/theme/board.css";
import "./ui/theme/celebrate.css";
import "./ui/theme/done.css";
import "./ui/theme/journey.css";
import "./ui/theme/reisefilm.css";
import "./ui/theme/erinnerung.css";
import "./ui/theme/anleitung.css";
import { render } from "preact";
import { App } from "./ui/App";
import { checkOnReturn, needRefresh, setUpdater } from "./ui/update";
import { recordError } from "./core/problem";

window.addEventListener("error", e => recordError(e.error ?? e.message));
window.addEventListener("unhandledrejection", e => recordError(e.reason));

function start(): void {
  render(<App />, document.getElementById("app")!);
  const w = window as unknown as { __appMounted?: boolean; __guard?: { mounted?: () => void } };
  if (w.__guard?.mounted) w.__guard.mounted(); else w.__appMounted = true;
}

// iPhone-App: erst die Geräte-Funktionen bereitstellen. Der Web-Build enthält diesen Zweig nicht.
if (import.meta.env.MODE === "ios") void import("./native/ios").then(m => { m.installIos(); start(); });
else start();

if (import.meta.env.PROD && import.meta.env.MODE !== "ios" && "serviceWorker" in navigator) {
  import("virtual:pwa-register").then(({ registerSW }) => {
    setUpdater(registerSW({
      onNeedRefresh: () => (needRefresh.value = true),
      onRegisteredSW: (_url, registration) => { if (registration) checkOnReturn(registration); },
    }));
  }).catch(() => { /* ohne Service Worker läuft die App trotzdem */ });
}
