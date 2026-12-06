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

function Eye({ mood }: { mood: Mood }) {
  if (mood === "happy" || mood === "cheer") {
    // fröhlich zugekniffen
    return <path data-eyes="closed" d="M33 37q6-8 12 0" fill="none" stroke={INK} stroke-width="3.4" stroke-linecap="round" />;
  }
  const look = mood === "think" ? { dx: 0.5, dy: -2.6 } : mood === "warn" ? { dx: -0.4, dy: 0.6 } : { dx: -1.4, dy: 0.4 };
  return (
    <g data-eyes="open" class="gambi__eyes">
      <ellipse cx="39" cy="35" rx="7.2" ry="8.2" fill="#fff" stroke={INK} stroke-width="2.6" />
      <circle cx={39 + look.dx} cy={35.5 + look.dy} r="4" fill={INK} />
      <circle cx={40.6 + look.dx} cy={33.6 + look.dy} r="1.5" fill="#fff" />
    </g>
  );
}

function Brow({ mood }: { mood: Mood }) {
  if (mood === "think") return <path d="M33 25q6-5 12-1" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
  if (mood === "warn") return <path d="M32 27l12-4" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
  return null;
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case "cheer":
      return <path d="M17 55q8 10 16 2z" fill="#7a1f2b" stroke={INK} stroke-width="2.6" stroke-linejoin="round" />;
    case "happy":
      return <path d="M17 56q8 7 15 2" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
    case "think":
      return <path d="M19 58h9" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
    case "warn":
      return <path d="M18 59q3-3 5 0t5 0" fill="none" stroke={INK} stroke-width="2.8" stroke-linecap="round" />;
    default:
      return <path d="M18 57q6 5 12 1" fill="none" stroke={INK} stroke-width="3" stroke-linecap="round" />;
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
          {/* Ohr mit Messingspitze */}
          <path d="M51 17L59 0L69 16z" fill={BODY} stroke={INK} stroke-width="3" stroke-linejoin="round" />
          <path d="M55.4 8.6L59 0l4.4 8.4z" fill={BRASS} stroke={INK} stroke-width="1.6" stroke-linejoin="round" />
          {/* Kopf und Hals im Profil */}
          <path d="M33 82C32 74 35 68 41 63C35 62 28 61 21 60C16 59 12 55 13 49C14 43 24 35 31 28C37 20 45 13 55 12C67 11 77 21 80 35C84 51 81 68 72 82Z"
            fill={BODY} stroke={INK} stroke-width="3" stroke-linejoin="round" />
          <path d="M38 79c0-8 3-13 9-17" fill="none" stroke={SHADE} stroke-width="4" stroke-linecap="round" />
          <path d="M26 34c4-5 9-10 14-14" fill="none" stroke={LIGHT} stroke-width="3" stroke-linecap="round" opacity=".8" />
          {/* Mähne am Rücken */}
          <path d="M61 13C73 15 82 26 85 40C88 56 84 72 76 84H67C73 71 76 56 74 43C72 31 66 21 58 16Z" fill={MANE} stroke={INK} stroke-width="3" stroke-linejoin="round" />
          <path d="M66 21c6 6 9 14 10 22c1 12-1 24-5 34" fill="none" stroke={MANE_LIGHT} stroke-width="3" stroke-linecap="round" />
          {/* Gesicht */}
          <ellipse cx="41" cy="48" rx="5" ry="3" fill={CHEEK} opacity=".5" />
          <ellipse cx="19" cy="48.5" rx="1.7" ry="2.3" fill={INK} />
          <Brow mood={mood} />
          <Eye mood={mood} />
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
          <circle cx="16" cy="20" r="3" />
          <circle cx="8" cy="9" r="4.6" />
        </g>
      )}
      {mood === "warn" && (
        <path class="gambi__sweat" d="M20 18q5 7 0 10q-5-3 0-10z" fill="#8fd3ff" stroke={INK} stroke-width="1.8" stroke-linejoin="round" />
      )}
    </svg>
  );
}
