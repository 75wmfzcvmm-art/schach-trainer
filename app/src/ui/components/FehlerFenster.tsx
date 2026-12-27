/** Gelegentliches Fenster „Hakt etwas?“: Die Meldung geht als E-Mail an uns, nicht in den App Store. Wann, entscheidet core/feedback.ts. */
import { signal } from "@preact/signals";
import { Bug } from "lucide-preact";
import { bugAnswered } from "../../core/feedback";
import { native } from "../../core/native";
import { getLastError, problemMailto } from "../../core/problem";
import { Button } from "./Button";
import { Sheet } from "./Feedback";

export const bugAsk = signal(false);

const isStandalone = () => window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

/** Vorausgefüllte E-Mail, auch für „Problem melden“ in den Einstellungen. */
export const problemLink = () => problemMailto({ version: __APP_VERSION__, geoeffnetAls: native() ? "iPhone-App" : isStandalone() ? "App vom Home-Bildschirm" : "Webseite im Browser", lastError: getLastError() });

function answer(reported: boolean): void {
  bugAsk.value = false;
  void bugAnswered(reported).catch(() => undefined);
}

export function FehlerFenster() {
  if (!bugAsk.value) return null;
  return (
    <Sheet open onClose={() => answer(false)} title="Hakt etwas?">
      <p style={{ marginBottom: "16px" }}>Schreib uns kurz, was los ist. Deine E-Mail kommt direkt bei uns an.</p>
      <a class="btn btn--primary btn--lg btn--block" href={problemLink()} onClick={() => answer(true)}><Bug aria-hidden="true" /> Fehler melden</a>
      <Button variant="ghost" block onClick={() => answer(false)}>Gerade nicht</Button>
    </Sheet>
  );
}
