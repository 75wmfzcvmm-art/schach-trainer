import { ArrowRight, Share, SquarePlus } from "lucide-preact";
import { useState } from "preact/hooks";
import { loadSettings } from "../../core/settings";
import { say } from "../../core/voice";
import { getMeta, putMeta } from "../../data/db";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { DailyGoalChoice } from "../components/DailyGoalChoice";
import { useCatalog } from "../useCatalog";
import { OpeningsGrid } from "./Openings";

export async function shouldOnboard(): Promise<boolean> {
  if (await getMeta<boolean>("onboarded")) return false;
  return (await loadSettings()).entries.length === 0;
}

export const markOnboarded = () => putMeta("onboarded", true);

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [hello] = useState(() => say("welcome"));
  const catalog = useCatalog();
  const finish = async () => { await markOnboarded(); onDone(); };
  return (
    <main class="screen screen--full stack onboarding">
      <div class="dots" aria-hidden="true">{[0, 1, 2, 3].map(i => <span class={i === step ? "on" : ""} />)}</div>
      {step === 0 && (
        <div class="stack onboarding__hero">
          <h1 class="title-xl">Eröffnungen, die sitzen.</h1>
          <p class="muted">Der Computer spielt eine echte Partie bis zur entscheidenden Stelle vor – du findest die Kombination. Was du kannst, kommt seltener, was hakt, öfter.</p>
          <Coach mood="happy" text={hello} />
          <Button variant="primary" size="lg" block icon={<ArrowRight />} onClick={() => setStep(1)}>Weiter</Button>
        </div>
      )}
      {step === 1 && (
        <div class="stack">
          <h1 class="title-lg">Was spielst du?</h1>
          <p class="muted">Tippe eine oder mehrere Eröffnungen an. Du kannst das später jederzeit ändern.</p>
          <OpeningsGrid catalog={catalog} query="" />
          <div class="sticky-cta">
            <Button variant="primary" size="lg" block disabled={!catalog.active.length} onClick={() => setStep(2)}>
              {catalog.active.length ? `Weiter mit ${catalog.active.length} Eröffnung${catalog.active.length > 1 ? "en" : ""}` : "Wähle mindestens eine"}
            </Button>
          </div>
        </div>
      )}
      {step === 2 && (
        <div class="stack onboarding__hero">
          <h1 class="title-lg">Wie viel pro Tag?</h1>
          <p class="muted">Dein Tagesziel. Du kannst es später in den Einstellungen ändern.</p>
          <DailyGoalChoice onChosen={() => setStep(3)} />
        </div>
      )}
      {step === 3 && (
        <div class="stack onboarding__hero">
          <h1 class="title-lg">Leg die App auf deinen Home-Bildschirm</h1>
          {isIos() ? (
            <ol class="howto">
              <li><Share aria-hidden="true" /> Unten in Safari auf „Teilen“ tippen</li>
              <li><SquarePlus aria-hidden="true" /> „Zum Home-Bildschirm“ wählen</li>
              <li>App ab jetzt immer über das neue Symbol öffnen – nur dort bleibt dein Fortschritt.</li>
            </ol>
          ) : (
            <ol class="howto">
              <li>Im Browser-Menü (⋮) „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen</li>
              <li>App ab jetzt immer über das neue Symbol öffnen.</li>
            </ol>
          )}
          <Button variant="primary" size="lg" block onClick={finish}>Los geht’s</Button>
        </div>
      )}
    </main>
  );
}
