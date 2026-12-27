import { Share, SquarePlus } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { experienceFromRating } from "../../core/plan";
import { native } from "../../core/native";
import { fetchRapidRating } from "../../core/chesscom";
import { loadSettings, saveSettings } from "../../core/settings";
import { clampStrength } from "../../core/strength";
import { markTourSeen, needsTour } from "../../core/tour";
import { Button } from "../components/Button";
import { Gambi } from "../components/Gambi";
import { MinutesChoice } from "../components/MinutesChoice";
import { useCatalog } from "../useCatalog";
import { ErsteAufgabe } from "./ErsteAufgabe";
import { OpeningsGrid } from "./Openings";
import { isStandalone } from "../standalone";
import { CHESSCOM_NOTE } from "../notices";
import { PrivacyLink } from "../components/PrivacyLink";

/** Tutorial einmal je Fassung (TOUR_VERSION); bisherige Nutzer behalten Eröffnungen und Lernstand. */
export const shouldOnboard = (): Promise<boolean> => needsTour("onboarded");

export const markOnboarded = () => markTourSeen("onboarded");

type Schritt = "aufgabe" | "ablegen" | "können" | "eröffnungen" | "zeit";
/** Erst eine Aufgabe, dann höchstens drei Fragen. „Ablegen“ vor den Fragen: Auf dem iPhone bleibt der Fortschritt nur in der App vom Home-Bildschirm. */
const schritte = (): Schritt[] => ["aufgabe", ...(native() || isStandalone() ? [] : ["ablegen" as const]), "können", "eröffnungen", "zeit"];

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export function Onboarding({ onDone, rating = fetchRapidRating }: { onDone: (experience: "beginner" | "known") => void; rating?: (name: string) => Promise<number | null> }) {
  const [folge] = useState(schritte);
  const [nr, setNr] = useState(0);
  const step = folge[nr];
  const weiter = () => { scrollTo(0, 0); setNr(n => Math.min(folge.length - 1, n + 1)); };
  /** null: noch keine Antwort und keine Wertung, dann ist keiner der beiden Knöpfe hervorgehoben. */
  const [experience, setExperience] = useState<"beginner" | "known" | null>(null);
  /** Aus der chess.com-Wertung; bleibt auch, wenn danach eine der beiden Antworten angetippt wird. */
  const rated = useRef<number | null>(null);
  const [username, setUsername] = useState("");
  const [ratingMessage, setRatingMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const catalog = useCatalog();
  const recommendationsApplied = useRef(false);
  useEffect(() => {
    if (step !== "eröffnungen" || experience !== "beginner" || !catalog.index || recommendationsApplied.current) return;
    recommendationsApplied.current = true;
    for (const slug of ["italian-game-white", "scandinavian-defense-black"]) {
      if (catalog.index.entries.some(e => e.slug === slug) && !catalog.active.includes(slug)) void catalog.toggle(slug);
    }
  }, [step, experience, catalog.index, catalog.active, catalog.toggle]);
  const finish = async () => { await markOnboarded(); onDone(experience ?? "known"); };
  const chooseExperience = async (value: "beginner" | "known") => {
    setExperience(value);
    await saveSettings({ ...(await loadSettings()), experience: value, strength: rated.current ?? (value === "beginner" ? 800 : 1200) });
    weiter();
  };
  const assess = async () => {
    if (!username.trim()) return;
    setBusy(true); setRatingMessage("");
    try {
      const result = await rating(username);
      if (result === null) setRatingMessage("Keine Wertung gefunden. Wähl einfach selbst.");
      else {
        const value = experienceFromRating(result);
        setExperience(value);
        rated.current = clampStrength(result);
        setRatingMessage(`Deine Schnellschach-Wertung: ${result}`);
        await saveSettings({ ...(await loadSettings()), experience: value, strength: rated.current, chesscomUser: username.trim() });
      }
    } catch { setRatingMessage("Keine Wertung gefunden. Wähl einfach selbst."); }
    finally { setBusy(false); }
  };
  return (
    <main class="screen screen--full onboarding">
      <div class="dots" aria-hidden="true">{folge.map((s, i) => <span key={s} class={i === nr ? "on" : ""} />)}</div>
      {step === "aufgabe" && <ErsteAufgabe onDone={weiter} />}
      {step === "ablegen" && (
        <div class="einstieg">
          <h1 class="title-lg">Leg Zugzy auf deinen Home-Bildschirm</h1>
          {isIos() ? (
            <ol class="howto">
              <li><Share aria-hidden="true" /> Unten in Safari auf „Teilen“ tippen</li>
              <li><SquarePlus aria-hidden="true" /> „Zum Home-Bildschirm“ wählen</li>
              <li>Zugzy ab jetzt über das neue Symbol öffnen. Nur dort bleibt dein Fortschritt.</li>
            </ol>
          ) : (
            <ol class="howto">
              <li>Im Browser-Menü (⋮) „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen</li>
              <li>Zugzy ab jetzt über das neue Symbol öffnen.</li>
            </ol>
          )}
          <div class="einstieg__unten"><Button variant="secondary" size="lg" block onClick={weiter}>Später</Button></div>
        </div>
      )}
      {step === "können" && (
        <div class="einstieg">
          <h1 class="title-lg">Wie gut kennst du Eröffnungen?</h1>
          <details class="stack stack--sm">
            <summary>Mit chess.com-Namen einschätzen</summary>
            <label class="stack stack--sm">chess.com-Name<input class="input" aria-label="chess.com-Name" aria-describedby="ob-cc-note" value={username} onInput={e => setUsername((e.target as HTMLInputElement).value)} /></label>
            <p class="faint" id="ob-cc-note">{CHESSCOM_NOTE} <PrivacyLink /></p>
            <Button disabled={busy || !username.trim()} onClick={() => void assess()}>{busy ? "Wird eingeschätzt …" : "Einschätzen"}</Button>
            {ratingMessage && <p role="status" class="muted">{ratingMessage}</p>}
          </details>
          <div class="einstieg__figur"><Gambi mood="think" size={150} /></div>
          <div class="einstieg__unten stack">
            <Button variant={experience === "beginner" ? "primary" : "secondary"} size="lg" block onClick={() => void chooseExperience("beginner")}>Ich fange gerade an</Button>
            <Button variant={experience === "known" ? "primary" : "secondary"} size="lg" block onClick={() => void chooseExperience("known")}>Ich kenne schon ein paar</Button>
          </div>
        </div>
      )}
      {step === "eröffnungen" && (
        <div class="stack">
          <h1 class="title-lg">Was willst du lernen?</h1>
          <p class="muted">{experience === "beginner" ? "Diese zwei passen gut für den Anfang. Du kannst sie jederzeit ändern." : "Eine oder zwei reichen für den Anfang."}</p>
          <OpeningsGrid catalog={catalog} query="" quickSelect />
          <div class="sticky-cta">
            <Button variant="primary" size="lg" block disabled={!catalog.active.length || catalog.pending.length > 0} onClick={weiter}>
              {catalog.pending.length ? "Karten werden geladen …" : catalog.active.length ? `Weiter mit ${catalog.active.length} Eröffnung${catalog.active.length > 1 ? "en" : ""}` : "Wähle mindestens eine"}
            </Button>
          </div>
        </div>
      )}
      {step === "zeit" && (
        <div class="einstieg">
          <h1 class="title-lg">Wie viel Zeit hast du am Tag?</h1>
          <div class="einstieg__figur"><Gambi mood="happy" size={150} /></div>
          <div class="einstieg__unten"><MinutesChoice onChosen={() => void finish()} /></div>
        </div>
      )}
    </main>
  );
}
