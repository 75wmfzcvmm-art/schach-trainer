import "@fontsource-variable/nunito";
import "./ui/theme/tokens.css";
import "./ui/theme/base.css";
import { render } from "preact";
import { App } from "./ui/App";

render(<App />, document.getElementById("app")!);
(window as unknown as { __appMounted?: boolean }).__appMounted = true;
