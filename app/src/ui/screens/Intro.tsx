import { SkipForward, Volume2 } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { getMeta, putMeta } from "../../data/db";
import { Button } from "../components/Button";
import { shouldOnboard } from "./Onboarding";

/** Vorstellungsvideo nur beim allerersten Öffnen (neue Nutzer, noch nie gesehen). */
export async function shouldShowIntro(): Promise<boolean> {
  if (await getMeta<boolean>("introSeen")) return false;
  return shouldOnboard();
}

export const markIntroSeen = () => putMeta("introSeen", true);

export function IntroVideo({ src, poster, onDone }: { src: string; poster?: string; onDone: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const finished = useRef(false);
  const [sound, setSound] = useState(false);
  const [progress, setProgress] = useState(0);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    ref.current?.pause?.();
    onDone();
  };

  const play = () => {
    const p = ref.current?.play?.();
    // Abspielen blockiert (z. B. Stromsparmodus): Video bleibt stehen, „Mit Ton ansehen“ startet es per Tipp.
    if (p && typeof p.catch === "function") p.catch(() => undefined);
  };

  useEffect(() => {
    const v = ref.current!;
    v.muted = true;
    v.setAttribute("muted", "");
    play();
  }, []);

  const withSound = () => {
    const v = ref.current!;
    v.currentTime = 0;
    v.muted = false;
    v.removeAttribute("muted");
    setSound(true);
    play();
  };

  return (
    <main class="intro">
      <video ref={ref} class="intro__video" src={src} poster={poster} preload="auto" playsinline
        aria-label="Vorstellungsvideo: Was der Muster-Trainer kann"
        onEnded={finish} onError={finish}
        onTimeUpdate={e => { const v = e.currentTarget; setProgress(v.duration ? v.currentTime / v.duration : 0); }} />
      <div class="intro__top">
        {!sound ? <Button variant="primary" size="sm" icon={<Volume2 />} onClick={withSound}>Mit Ton ansehen</Button> : <span />}
        <Button size="sm" class="intro__skip" icon={<SkipForward />} onClick={finish}>Überspringen</Button>
      </div>
      <div class="intro__bar" aria-hidden="true"><div class="intro__fill" style={{ width: `${progress * 100}%` }} /></div>
    </main>
  );
}
