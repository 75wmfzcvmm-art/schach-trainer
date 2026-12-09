import { Play, SkipForward, Volume2 } from "lucide-preact";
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

/** Wartezeit, nach der ein nicht gestartetes Video (z. B. iPhone im Stromsparmodus) einen Abspielknopf bekommt. */
export const START_TIMEOUT_MS = 2500;

export function IntroVideo({ src, poster, onDone }: { src: string; poster?: string; onDone: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const finished = useRef(false);
  const playing = useRef(false);
  const [sound, setSound] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [progress, setProgress] = useState(0);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    ref.current?.pause?.();
    onDone();
  };

  const play = () => {
    const p = ref.current?.play?.();
    if (p && typeof p.then === "function") p.then(() => { playing.current = true; setBlocked(false); }, () => setBlocked(true));
  };

  useEffect(() => {
    const v = ref.current!;
    v.muted = true;
    v.setAttribute("muted", "");
    play();
    // Startet das Video nicht (Autoplay gesperrt, Datensparmodus …), sichtbar zum Antippen anbieten.
    const t = setTimeout(() => { if (!playing.current && !finished.current) setBlocked(true); }, START_TIMEOUT_MS);
    return () => clearTimeout(t);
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
        onClick={() => { if (blocked) withSound(); }}
        onPlaying={() => { playing.current = true; setBlocked(false); }}
        onEnded={finish} onError={finish}
        onTimeUpdate={e => { const v = e.currentTarget; setProgress(v.duration ? v.currentTime / v.duration : 0); }} />
      {blocked && (
        <button class="intro__play" onClick={withSound} aria-label="Video abspielen">
          <span class="intro__play-icon"><Play /></span>
          <span>Video abspielen</span>
        </button>
      )}
      <div class="intro__top">
        {!sound && !blocked ? <Button variant="primary" size="sm" icon={<Volume2 />} onClick={withSound}>Mit Ton ansehen</Button> : <span />}
        <Button size="sm" class="intro__skip" icon={<SkipForward />} onClick={finish}>Überspringen</Button>
      </div>
      <div class="intro__bar" aria-hidden="true"><div class="intro__fill" style={{ transform: `scaleX(${progress})` }} /></div>
    </main>
  );
}
