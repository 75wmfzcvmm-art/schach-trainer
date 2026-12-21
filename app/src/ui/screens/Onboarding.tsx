import { ArrowRight, Share, SquarePlus } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { experienceFromRating } from "../../core/plan";
import { fetchRapidRating } from "../../core/chesscom";
import { loadSettings, saveSettings } from "../../core/settings";
import { clampStrength } from "../../core/strength";
import { say } from "../../core/voice";
import { markTourSeen, needsTour } from "../../core/tour";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { MinutesChoice } from "../components/MinutesChoice";
import { useCatalog } from "../useCatalog";
import { OpeningsGrid } from "./Openings";
import { Stepper } from "../components/Controls";
import { CHESSCOM_NOTE } from "../notices";
import { PrivacyLink } from "../components/PrivacyLink";

/** Tutorial einmal je Fassung (TOUR_VERSION); bisherige Nutzer behalten Eröffnungen und Lernstand. */
export const shouldOnboard = (): Promise<boolean> => needsTour("onboarded");

export const markOnboarded = () => markTourSeen("onboarded");

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export function Onboarding({ onDone, rating = fetchRapidRating }: { onDone: (experience: "beginner" | "known") => void; rating?: (name: string) => Promise<number | null> }) {
  const [step, setStep] = useState(0);
  const [experience, setExperience] = useState<"beginner" | "known">("known");
  const [strength, setStrength] = useState(1200);
  const [username, setUsername] = useState("");
  const [ratingMessage, setRatingMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [hello] = useState(() => say("welcome"));
  const catalog = useCatalog();
  const recommendationsApplied = useRef(false);
  useEffect(() => {
    if (step !== 2 || experience !== "beginner" || !catalog.index || recommendationsApplied.current) return;
    recommendationsApplied.current = true;
    for (const slug of ["italian-game-white", "scandinavian-defense-black"]) {
      if (catalog.index.entries.some(e => e.slug === slug) && !catalog.active.includes(slug)) void catalog.toggle(slug);
    }
  }, [step, experience, catalog.index, catalog.active, catalog.toggle]);
  const finish = async () => { await markOnboarded(); onDone(experience); };
  const chooseExperience = async (value: "beginner" | "known") => {
    setExperience(value);
    setStrength(value === "beginner" ? 800 : 1200);
    await saveSettings({ ...(await loadSettings()), experience: value, strength: value === "beginner" ? 800 : 1200 });
    setStep(2);
  };
  const assess = async () => {
    if (!username.trim()) return;
    setBusy(true); setRatingMessage("");
    try {
      const result = await rating(username);
      if (result === null) setRatingMessage("Konnte keine Wertung finden – wähl einfach selbst.");
      else {
        const value = experienceFromRating(result);
        setExperience(value);
        setStrength(clampStrength(result));
        setRatingMessage(`Deine Schnellschach-Wertung: ${result}`);
        await saveSettings({ ...(await loadSettings()), experience: value, strength: clampStrength(result), chesscomUser: username.trim() });
      }
    } catch { setRatingMessage("Konnte keine Wertung finden – wähl einfach selbst."); }
    finally { setBusy(false); }
  };
  return (
    <main class="screen screen--full stack onboarding">
      <div class="dots" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <span class={i === step ? "on" : ""} />)}</div>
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
          <h1 class="title-lg">Wie gut kennst du Eröffnungen?</h1>
          <Button variant={experience === "beginner" ? "primary" : "secondary"} size="lg" block onClick={() => void chooseExperience("beginner")}>Ich fange gerade an</Button>
          <Button variant={experience === "known" ? "primary" : "secondary"} size="lg" block onClick={() => void chooseExperience("known")}>Ich kenne schon ein paar</Button>
          <details class="stack stack--sm">
            <summary>Mit chess.com-Namen einschätzen</summary>
            <label class="stack stack--sm">chess.com-Name<input class="input" aria-label="chess.com-Name" aria-describedby="ob-cc-note" value={username} onInput={e => setUsername((e.target as HTMLInputElement).value)} /></label>
            <p class="faint" id="ob-cc-note">{CHESSCOM_NOTE} <PrivacyLink /></p>
            <Button disabled={busy || !username.trim()} onClick={() => void assess()}>{busy ? "Wird eingeschätzt …" : "Einschätzen"}</Button>
            {ratingMessage && <p role="status" class="muted">{ratingMessage}</p>}
          </details>
        </div>
      )}
      {step === 2 && (
        <div class="stack">
          <h1 class="title-lg">Was spielst du?</h1>
          <p class="muted">Tippe eine oder mehrere Eröffnungen an. Du kannst das später jederzeit ändern.</p>
          {experience === "beginner" && <p class="muted">Für Anfänger empfohlen: Italienische Partie (Weiß) und Skandinavische Verteidigung (Schwarz) – schon ausgewählt.</p>}
          <OpeningsGrid catalog={catalog} query="" quickSelect />
          <div class="sticky-cta">
            <Button variant="primary" size="lg" block disabled={!catalog.active.length || catalog.pending.length > 0} onClick={() => setStep(3)}>
              {catalog.pending.length ? "Karten werden geladen …" : catalog.active.length ? `Weiter mit ${catalog.active.length} Eröffnung${catalog.active.length > 1 ? "en" : ""}` : "Wähle mindestens eine"}
            </Button>
          </div>
        </div>
      )}
      {step === 3 && (
        <div class="stack onboarding__hero">
          {/* Erst die Stärke: die Zeitwahl führt sofort weiter */}
          <h1 class="title-lg">Wie stark spielst du?</h1>
          <Stepper label="Spielstärke" hint="Puzzles und neue Varianten richten sich danach. Steigt von selbst, wenn du gut löst." value={strength} min={600} max={2400} step={100} onChange={v => { setStrength(v); void loadSettings().then(s => saveSettings({ ...s, strength: v })); }} />
          <h2 class="title-lg onboarding__subtitle">Wie viel Zeit hast du am Tag?</h2>
          <MinutesChoice onChosen={() => setStep(4)} />
        </div>
      )}
      {step === 4 && (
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
