/** Gambis Stimme: vorab aufgenommene Sprüche (app/public/voice), nie live erzeugt – der Schlüssel bleibt außerhalb der App. */
import phrases from "../data/phrases.json";

export const PHRASE_CATEGORIES = [
  "welcome", "start_trap_punish", "start_trap_avoid", "start_key_move", "start_line", "start_motif", "start_my_mistake",
  "correct", "combo", "alternative", "wrong_first", "wrong_second", "wrong_last", "move_shown", "solution", "practice",
  "solved_after_help", "explain", "explain_trap", "session_done",
] as const;
export type PhraseCategory = (typeof PHRASE_CATEGORIES)[number];
export interface Phrase { id: string; category: string; text: string }

export interface VoicePlayer { play(src: string): Promise<void> | void; stop(): void }

/** Ein einziges Audio-Element: ein neuer Spruch beendet den alten. */
function htmlPlayer(): VoicePlayer {
  let audio: HTMLAudioElement | null = null;
  return {
    play(src) {
      audio ??= new Audio();
      audio.src = src;
      return audio.play();
    },
    stop() { audio?.pause(); },
  };
}

let player: VoicePlayer | null = null;
let sound = true;
let voice = true;
const last = new Map<string, string>();

export const setVoicePlayer = (p: VoicePlayer) => { player = p; };
export const setVoiceEnabled = (soundOn: boolean, voiceOn: boolean) => { sound = soundOn; voice = voiceOn; };

const url = (id: string) => `${import.meta.env.BASE_URL}voice/${id}.mp3`;

/** Eine bestimmte Aufnahme abspielen (z. B. Eröffnungs-Erklärung); still, wenn Klang oder Gambi aus. */
export function playClip(id: string): void {
  if (!sound || !voice) return;
  try {
    player ??= htmlPlayer();
    player.stop();
    const r = player.play(url(id));
    if (r && typeof r.catch === "function") r.catch(() => undefined);
  } catch {
    /* Stimme ist Beiwerk */
  }
}

/** Spruch der Kategorie wählen (nie zweimal derselbe hintereinander), abspielen und den Text zurückgeben. */
export function say(category: PhraseCategory, rnd: () => number = Math.random): string {
  const list = (phrases as Phrase[]).filter(p => p.category === category);
  if (!list.length) return "";
  const options = list.length > 1 ? list.filter(p => p.id !== last.get(category)) : list;
  const pick = options[Math.min(options.length - 1, Math.floor(rnd() * options.length))];
  last.set(category, pick.id);
  playClip(pick.id);
  return pick.text;
}
