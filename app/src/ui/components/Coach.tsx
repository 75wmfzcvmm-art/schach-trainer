export type Mood = "happy" | "neutral" | "warn";

export const PHRASES: Record<Mood, string[]> = {
  happy: ["Stark!", "Genau so!", "Sauber gespielt!", "Das sitzt!", "Wie ein Großmeister!"],
  neutral: ["Was ist hier der beste Plan?", "Schau genau hin.", "Du bist dran.", "Finde die Kombination."],
  warn: ["Fast – schau, was jetzt droht.", "Nicht ganz. Der Gegner hat eine Antwort.", "Vorsicht, das geht schief.", "Knapp daneben."],
};

export function pickPhrase(mood: Mood, rnd: () => number = Math.random): string {
  const list = PHRASES[mood];
  return list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
}

/** Eigener, schlichter Springer-Kopf als Trainer-Figur. */
export function KnightIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="knight-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffd27a" />
          <stop offset="1" stop-color="#d0901f" />
        </linearGradient>
      </defs>
      <path fill="url(#knight-g)" d="M10.5 26c.2-5 3.3-7.1 2.7-10.6l-5 1.4c-1.6.5-2.6-1.3-1.6-2.5l5.7-7.2c.9-1.2 2.2-1.6 3.2-1.2l1.1-1.9 1.4 2.6c5.3 1 8.6 6.4 8 19.4z" />
      <rect x="7.5" y="25.2" width="18" height="3.6" rx="1.8" fill="#b98419" />
      <circle cx="15.3" cy="9.6" r="1.25" fill="#2b1b00" />
      <path d="M19 9.5c2 1.3 3.2 3.6 3.4 6.6" stroke="#fff3c4" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".7" />
    </svg>
  );
}

export function Coach({ mood, text }: { mood: Mood; text: string }) {
  return (
    <div class={`coach coach--${mood}`} role="status" aria-live="polite">
      <div class="coach__avatar"><KnightIcon /></div>
      <div class="coach__bubble" key={text}>{text}</div>
    </div>
  );
}
