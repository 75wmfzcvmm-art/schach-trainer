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

/** In der iPhone-App liegen dieselben Aufnahmen kleiner als AAC (scripts/ios-build.mjs). */
const EXT = import.meta.env.MODE === "ios" ? "m4a" : "mp3";
const url = (id: string) => `${import.meta.env.BASE_URL}voice/${id}.${EXT}`;

/** Zählt jeden neuen Sprechauftrag: eine laufende Folge von Sätzen bricht ab, sobald etwas Neues gesagt wird. */
let turn = 0;

/** Text so, wie er gesprochen und gerechnet wird: ohne doppelte Leerzeichen. */
const norm = (text: string) => text.trim().split(/\s+/).join(" ");

/** Name der Aufnahme eines beliebigen Textes: FNV-1a (32 Bit) über UTF-8 – dieselbe Rechnung wie text_id() in scripts/record_voice.py. */
export function textId(text: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(norm(text))) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/**
 * Texte nacheinander vorlesen (Erklärungen, Merksätze, feste Sätze), aus voice/t/<textId>.mp3.
 * Fehlt eine Aufnahme, geht es still mit dem nächsten Text weiter. Bricht ab, sobald etwas anderes gesagt wird.
 */
export function speak(...texts: (string | null | undefined)[]): Promise<void> {
  const mine = ++turn;
  return speakFrom(mine, texts);
}

async function speakFrom(mine: number, texts: (string | null | undefined)[]): Promise<void> {
  for (const text of texts) {
    if (mine !== turn) return;
    if (text && norm(text)) await play(`t/${textId(text)}`, null);
  }
}

/** Nummer des letzten Sprechauftrags (für hush(nur)). */
export const voiceTurn = () => turn;

/** Gambi verstummt (z. B. Blatt geschlossen); mit `only` nur, wenn seitdem nichts Neues gesagt wurde. */
export function hush(only?: number) {
  if (only !== undefined && only !== turn) return;
  ++turn;
  try { player?.stop(); } catch { /* Stimme ist Beiwerk */ }
}

/**
 * Eine bestimmte Aufnahme abspielen (z. B. Eröffnungs-Erklärung); still, wenn Klang oder Gambi aus.
 * Das Ergebnis erfüllt sich, wenn die Aufnahme zu Ende ist (oder gar nicht lief) – nie mit Fehler.
 */
export function playClip(id: string): Promise<void> {
  ++turn;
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
  return sayThen(category, [], rnd);
}

/** Wie say(), danach liest Gambi die Texte vor (z. B. „Die Idee dahinter:“ und dann den Merksatz). */
export function sayThen(category: PhraseCategory, then: (string | null | undefined)[], rnd: () => number = Math.random): string {
  const list = (phrases as Phrase[]).filter(p => p.category === category);
  if (!list.length) return "";
  const options = list.length > 1 ? list.filter(p => p.id !== last.get(category)) : list;
  const pick = options[Math.min(options.length - 1, Math.floor(rnd() * options.length))];
  last.set(category, pick.id);
  const mine = ++turn;
  void play(pick.id, accent).then(() => speakFrom(mine, then));
  return (accent && OWN[accent]?.[pick.id]) || pick.text;
}
