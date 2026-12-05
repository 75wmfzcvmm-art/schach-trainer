import "@fontsource-variable/nunito";
import "chessground/assets/chessground.base.css";
import "chessground/assets/chessground.cburnett.css";
import "./ui/theme/tokens.css";
import "./ui/theme/base.css";
import "./ui/theme/screens.css";
import "./ui/theme/board.css";
import { render } from "preact";
import { App } from "./ui/App";

render(<App />, document.getElementById("app")!);
(window as unknown as { __appMounted?: boolean }).__appMounted = true;
