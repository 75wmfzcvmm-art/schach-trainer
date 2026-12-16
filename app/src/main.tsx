import "@fontsource-variable/nunito";
import "./ui/theme/pieces.css";
import "./ui/theme/tokens.css";
import "./ui/theme/base.css";
import "./ui/theme/screens.css";
import "./ui/theme/board.css";
import "./ui/theme/celebrate.css";
import "./ui/theme/done.css";
import "./ui/theme/journey.css";
import { render } from "preact";
import { App } from "./ui/App";
import { needRefresh, setUpdater } from "./ui/update";
import { recordError } from "./core/problem";

window.addEventListener("error", e => recordError(e.error ?? e.message));
window.addEventListener("unhandledrejection", e => recordError(e.reason));

render(<App />, document.getElementById("app")!);
(window as unknown as { __appMounted?: boolean }).__appMounted = true;

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  import("virtual:pwa-register").then(({ registerSW }) => {
    setUpdater(registerSW({ onNeedRefresh: () => (needRefresh.value = true) }));
  }).catch(() => { /* ohne Service Worker läuft die App trotzdem */ });
}
