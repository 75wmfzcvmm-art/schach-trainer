/** Gambis Stimme: vorab aufgenommene Sprüche (app/public/voice), nie live erzeugt – der Schlüssel bleibt außerhalb der App. */
import phrases from "../data/phrases.json";
import accentPhrases from "../data/phrases-accent.json";

/** Sprüche mit Wörtern der Landessprache je Akzent (gleicher Text wie die Aufnahme). */
const OWN = accentPhrases as Record<string, Record<string, string>>;

export const PHRASE_CATEGORIES = [
  "welcome", "start_trap_punish", "start_trap_avoid", "start_key_move", "start_line", "start_motif", "start_my_mistake",
  "correct", "combo", "alternative", "wrong_first", "wrong_second", "wrong_last", "move_shown", "solution", "practice",
  "solved_after_help", "explain", "explain_trap", "session_done",
] as const;
export type PhraseCategory = (typeof PHRASE_CATEGORIES)[number];
export interface Phrase { id: string; category: string; text: string }

/** play() endet, wenn die Aufnahme zu Ende gespielt (oder angehalten) ist; schlägt fehl, wenn sie nicht abspielbar ist. */
export interface VoicePlayer { play(src: string): Promise<void> | void; stop(): void }

/** Ein einziges Audio-Element: ein neuer Spruch beendet den alten. */
function htmlPlayer(): VoicePlayer {
  let audio: HTMLAudioElement | null = null;
  let current = 0;
  return {
    play(src) {
      audio ??= new Audio();
      const a = audio;
      const mine = ++current;
      a.src = src;
      return new Promise<void>((resolve, reject) => {
        const off = () => { a.removeEventListener("ended", end); a.removeEventListener("pause", end); a.removeEventListener("error", fail); };
        // Ein später eintreffendes „pause“ des vorigen Spruchs zählt nicht: nur wenn wirklich angehalten.
        const end = () => { if (mine !== current || a.paused) { off(); resolve(); } };
        const fail = () => { off(); reject(new Error("Aufnahme nicht abspielbar")); };
        a.addEventListener("ended", end);
        a.addEventListener("pause", end);
        a.addEventListener("error", fail);
        a.play().catch(e => { off(); reject(e); });
      });
    },
    stop() { audio?.pause(); },
  };
}

let player: VoicePlayer | null = null;
let accent: string | null = null;
/** Akzent für Gambis Sprüche (Ordner voice/<akzent>/); null = normale Stimme. */
export const setVoiceAccent = (a: string | null) => { accent = a; };
let sound = true;
let voice = true;
const last = new Map<string, string>();

export const setVoicePlayer = (p: VoicePlayer) => { player = p; };
export const setVoiceEnabled = (soundOn: boolean, voiceOn: boolean) => { sound = soundOn; voice = voiceOn; };

const url = (id: string) => `${import.meta.env.BASE_URL}voice/${id}.mp3`;

/**
 * Eine bestimmte Aufnahme abspielen (z. B. Eröffnungs-Erklärung); still, wenn Klang oder Gambi aus.
 * Das Ergebnis erfüllt sich, wenn die Aufnahme zu Ende ist (oder gar nicht lief) – nie mit Fehler.
 */
export function playClip(id: string): Promise<void> {
  return play(id, null);
}

/** Abspielen; mit Akzent zuerst voice/<akzent>/<id>.mp3, fehlt die Datei, die normale Stimme. */
function play(id: string, withAccent: string | null): Promise<void> {
  if (!sound || !voice) return Promise.resolve();
  try {
    player ??= htmlPlayer();
    player.stop();
    const p = player;
    return Promise.resolve(p.play(url(withAccent ? `${withAccent}/${id}` : id))).catch(() => {
      if (!withAccent) return undefined;
      try {
        return Promise.resolve(p.play(url(id))).catch(() => undefined);
      } catch { return undefined; /* Stimme ist Beiwerk */ }
    });
  } catch {
    return Promise.resolve();   /* Stimme ist Beiwerk */
  }
}

/** Spruch der Kategorie wählen (nie zweimal derselbe hintereinander), abspielen und den Text zurückgeben. */
export function say(category: PhraseCategory, rnd: () => number = Math.random): string {
  const list = (phrases as Phrase[]).filter(p => p.category === category);
  if (!list.length) return "";
  const options = list.length > 1 ? list.filter(p => p.id !== last.get(category)) : list;
  const pick = options[Math.min(options.length - 1, Math.floor(rnd() * options.length))];
  last.set(category, pick.id);
  void play(pick.id, accent);
  return (accent && OWN[accent]?.[pick.id]) || pick.text;
}
