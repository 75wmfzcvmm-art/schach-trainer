/** Gambi – das Maskottchen: eine freundliche Springer-Figur im Profil (eigener Entwurf). Stimmung über Auge, Braue, Mund und kleine Extras. */
export type Mood = "neutral" | "happy" | "cheer" | "think" | "warn";
export const MOODS: Mood[] = ["neutral", "happy", "cheer", "think", "warn"];

const INK = "#1b2a44";
const BODY = "#7493bc";
const SHADE = "#5d7ca6";
const LIGHT = "#a9c0de";
const MANE = "#2f4a72";
const MANE_LIGHT = "#4a6a96";
const BRASS = "#e8b85a";
const BRASS_DEEP = "#b98419";
const BASE = "#3f5f88";
const BASE_DARK = "#2f4b70";
const CHEEK = "#ff9aa2";

function Eyes({ mood }: { mood: Mood }) {
  if (mood === "happy" || mood === "cheer") {
    // fröhlich zugekniffen
    return (
      <g data-eyes="closed" fill="none" stroke={INK} stroke-width="3.2" stroke-linecap="round">
        <path d="M31 35q6-7 12 0" />
        <path d="M43 32q6-7 12 0" />
      </g>
    );
  }
  const l = mood === "think" ? { dx: 1, dy: -2.8 } : mood === "warn" ? { dx: 0, dy: 0.8 } : { dx: -1.6, dy: 0.6 };
  return (
    <g data-eyes="open" class="gambi__eyes">
      <ellipse cx="49" cy="31" rx="6.6" ry="8" fill="#fff" stroke={INK} stroke-width="2.6" />
      <ellipse cx="37" cy="34" rx="6.2" ry="7.6" fill="#fff" stroke={INK} stroke-width="2.6" />
      <circle cx={47.6 + l.dx} cy={32 + l.dy} r="3.7" fill={INK} />
      <circle cx={35.6 + l.dx} cy={35 + l.dy} r="3.5" fill={INK} />
      <circle cx={48.9 + l.dx} cy={30.4 + l.dy} r="1.4" fill="#fff" />
      <circle cx={36.9 + l.dx} cy={33.4 + l.dy} r="1.3" fill="#fff" />
    </g>
  );
}

function Brows({ mood }: { mood: Mood }) {
  if (mood === "think") return <path d="M44 20q6-5 12 0" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
  if (mood === "warn") {
    return (
      <g fill="none" stroke={INK} stroke-width="3" stroke-linecap="round">
        <path d="M31 25l8-4" />
        <path d="M56 21l-9-2" />
      </g>
    );
  }
  return null;
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case "cheer":
      return (
        <g>
          <path d="M15 53q11 13 25 -1q-12 3 -25 1z" fill="#7a1f2b" stroke={INK} stroke-width="2.6" stroke-linejoin="round" />
          <path d="M17 54.4q10 2.4 21 -1.2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" />
          <ellipse cx="28" cy="59.6" rx="5" ry="2.2" fill="#ff8fa3" />
        </g>
      );
    case "happy":
      return <path d="M15 54q11 10 25 -2" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
    case "think":
      return <path d="M21 58h9" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
    case "warn":
      return <path d="M18 58q3-3 6 0t6 0" fill="none" stroke={INK} stroke-width="2.8" stroke-linecap="round" />;
    default:
      return <path d="M17 55q10 7 21 0" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
  }
}

export function Gambi({ mood, size = 56 }: { mood: Mood; size?: number }) {
  return (
    <svg class={`gambi gambi--${mood}`} viewBox="0 0 100 120" width={`${size}px`} height={`${Math.round(size * 1.2)}px`} role="img" aria-label="Gambi">
      <g class="gambi__body">
        {/* Sockel */}
        <rect x="16" y="104" width="70" height="11" rx="4.5" fill={BASE_DARK} stroke={INK} stroke-width="3" />
        <path d="M27 95h48l6 10H21z" fill={BASE} stroke={INK} stroke-width="3" stroke-linejoin="round" />
        <rect x="25" y="88" width="52" height="8" rx="4" fill={BRASS} stroke={INK} stroke-width="3" />
        <path d="M29 92h44" stroke={BRASS_DEEP} stroke-width="1.6" stroke-linecap="round" opacity=".6" />
        <rect x="29" y="81" width="44" height="8" rx="3" fill={SHADE} stroke={INK} stroke-width="3" />
        <g class="gambi__head">
          {/* Kopf und Hals im Profil – eine geschlossene Kontur */}
          <path d="M33 82C32 74 35 68 41 64C34 64 25 63 19 61C12 59 8 53 9 47C10 40 17 36 23 32C30 22 41 13 54 12C67 11 77 21 80 35C84 51 81 68 72 82Z"
            fill={BODY} stroke={INK} stroke-width="3" stroke-linejoin="round" />
          <path d="M38 79c0-8 3-13 9-16" fill="none" stroke={SHADE} stroke-width="4" stroke-linecap="round" />
          {/* Ohr mit Messingspitze – über dem Kopf, ohne Unterkante, damit die Kontur geschlossen bleibt */}
          <path d="M44 22L52 0.5L62 19" fill={BODY} stroke={INK} stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />
          <path d="M49.8 6.6L52 0.5l2.7 6z" fill={BRASS} stroke={INK} stroke-width="1.4" stroke-linejoin="round" />
          <path d="M51 9l-3 9" fill="none" stroke={SHADE} stroke-width="2.4" stroke-linecap="round" />
          {/* helle Schnauze mit eingerollter Nüster */}
          <ellipse cx="21" cy="50" rx="10.5" ry="8.6" fill={LIGHT} />
          <path d="M14 47q2.6-3.4 5.2-0.4q-1 2.6-3.6 1.4" fill="none" stroke={INK} stroke-width="2.2" stroke-linecap="round" />
          {/* Mähne am Rücken mit Strähnen */}
          <path d="M61 13C73 15 82 26 85 40C88 56 84 72 76 84H67C73 71 76 56 74 43C72 31 66 21 58 16Z" fill={MANE} stroke={INK} stroke-width="3" stroke-linejoin="round" />
          <path d="M65 20c7 6 10 15 11 24c1 12-1 23-5 33" fill="none" stroke={MANE_LIGHT} stroke-width="3" stroke-linecap="round" />
          <path d="M71 22c5 7 7 14 8 21" fill="none" stroke={MANE_LIGHT} stroke-width="2" stroke-linecap="round" opacity=".8" />
          {/* Stirnlocke */}
          <path d="M57 15q-9 1-12 8q6-2 10-1q-2-4 2-7z" fill={MANE} stroke={INK} stroke-width="2.4" stroke-linejoin="round" />
          {/* Gesicht */}
          <ellipse cx="44" cy="47" rx="5" ry="3" fill={CHEEK} opacity=".5" />
          <Brows mood={mood} />
          <Eyes mood={mood} />
          <Mouth mood={mood} />
        </g>
      </g>
      {mood === "cheer" && (
        <g class="gambi__sparkles" fill={BRASS} stroke={INK} stroke-width="1.6" stroke-linejoin="round">
          <path d="M90 10l2.6 6.2 6.2 2.6-6.2 2.6-2.6 6.2-2.6-6.2-6.2-2.6 6.2-2.6z" />
          <path d="M10 14l1.9 4.4 4.4 1.9-4.4 1.9-1.9 4.4-1.9-4.4-4.4-1.9 4.4-1.9z" />
        </g>
      )}
      {mood === "think" && (
        <g class="gambi__thought" fill="#fff" stroke={INK} stroke-width="2">
          <circle cx="12" cy="18" r="3" />
          <circle cx="6" cy="8" r="4.4" />
        </g>
      )}
      {mood === "warn" && (
        <path class="gambi__sweat" d="M14 14q5 7 0 10q-5-3 0-10z" fill="#8fd3ff" stroke={INK} stroke-width="1.8" stroke-linejoin="round" />
      )}
    </svg>
  );
}
