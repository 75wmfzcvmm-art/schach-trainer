/** Gambi – das Maskottchen: ein Fohlen als Springerfigur im Profil (eigener Entwurf, Vorlagen in docs/brand/zugzy-logo/maskottchen).
 *  Vier flache Farben, keine Schatten. Die Stimmung steckt in Kopfhaltung, Ohr, Auge und Maul, nicht in Zubehör. */
export type Mood = "neutral" | "happy" | "cheer" | "think" | "warn";
export const MOODS: Mood[] = ["neutral", "happy", "cheer", "think", "warn"];

const INK = "#14233f";
const HONEY = "#f2b544";
const CHESTNUT = "#a94f24";
const CREAM = "#ffe6b8";

/** Zeichenfläche und Kopfhaltung, auch für Zubehör, das genau auf dem Kopf sitzen muss (Brille im Video). */
export const GAMBI_VIEWBOX = "8 -2 98 117.6";
const HEAD_TILT: Record<Mood, number> = { neutral: 0, happy: -7, cheer: 15, think: 6, warn: -3 };
const EAR_TILT: Record<Mood, number> = { neutral: 16, happy: 26, cheer: 4, think: 2, warn: 58 };
export const headTransform = (mood: Mood) => `rotate(${HEAD_TILT[mood]} 68 52)`;

const line = { fill: "none", stroke: INK, "stroke-linecap": "round", "stroke-linejoin": "round" } as const;

function Eye({ mood }: { mood: Mood }) {
  if (mood === "happy" || mood === "cheer") {
    return (
      <g data-eyes="closed" {...line} stroke-width="3.4">
        <path d={mood === "happy" ? "M37 45.5C39.5 51.5 47 52.5 51.5 46" : "M37 49.5C39 40.5 48.5 39 52 47"} />
      </g>
    );
  }
  const [dx, dy] = mood === "think" ? [-1.2, -1] : mood === "warn" ? [0.6, 1] : [0, 0];
  return (
    <g data-eyes="open" class="gambi__eyes">
      <ellipse cx="44.5" cy="46" rx="6.6" ry="8.2" transform="rotate(8 44.5 46)" fill={INK} />
      <circle cx={43.2 + dx} cy={43 + dy} r="1.9" fill="#fff" />
    </g>
  );
}

function Brow({ mood }: { mood: Mood }) {
  if (mood === "think") return <path d="M50.5 34.5Q55 33 58.5 37" {...line} stroke-width="2.6" />;
  if (mood === "warn") return <path d="M33.5 40Q35.5 36 40 34.5" {...line} stroke-width="2.6" />;
  return null;
}

const MOUTH: Record<Exclude<Mood, "cheer">, string> = {
  neutral: "M20.5 70.5Q29 73 35.5 66.5",
  happy: "M20 69.5Q29 74.5 37 65.5",
  think: "M24 71.5L33 69",
  warn: "M22 72.5Q27 68 34 70",
};

function Mouth({ mood }: { mood: Mood }) {
  if (mood === "cheer") return <path d="M20 69C26 71 32 69.5 37.5 64.5C40.5 71 37.5 78 31.5 79C25 79.5 20.5 76 20 69Z" fill={INK} />;
  return <path d={MOUTH[mood]} {...line} stroke-width="2.8" />;
}

export function Gambi({ mood, size = 56 }: { mood: Mood; size?: number }) {
  return (
    <svg class={`gambi gambi--${mood}`} viewBox={GAMBI_VIEWBOX} width={`${size}px`} height={`${Math.round(size * 1.2)}px`} role="img" aria-label="Gambi">
      <g class="gambi__body">
        {/* Hals */}
        <path d="M52 62C54 78 47 90 42 101H80C85 84 86 62 82 42Z" fill={HONEY} />
        <g class="gambi__head" transform={headTransform(mood)}>
          {/* Mähne hinter dem Kopf */}
          <path d="M64 14C80 8 94 17 97 30C98 36 96.5 41 93 43C101 47 105 57 102 64C100 69 97 71 93.5 71C99 77 99.5 87 94 92C85 93 77 84 77 70C86 54 84 28 64 14Z" fill={CHESTNUT} />
          {/* Kopf und helle Schnauze */}
          <path d="M35 24C43 13 58 10 70 15C86 22 92 40 84 55C78 67 65 71 55 67.5C49 71 44 75 38 77.5C28 81.5 16 78 14 68C12.5 60 17 55 22 49C28 41 29 32 35 24Z" fill={HONEY} />
          <path d="M19.3 52.3C27 50.5 34.5 53.5 38 61C40.5 66.5 40.2 71.5 39.2 77C28 81.5 16 78 14 68C12.9 61.5 15.7 56.8 19.3 52.3Z" fill={CREAM} />
          {/* Schopf, davor ein kleines rundes Ohr hinten am Kopf (nie auf der Stirn, sonst wirkt es wie ein Horn) */}
          <path d="M66 15C56 7 42 11 38.5 27C42.5 24.5 46 24 49 25.5C48.5 29 47.5 31.5 45.5 34.5C57 32.5 65.5 25.5 66 15Z" fill={CHESTNUT} />
          <path transform={`translate(69 18) rotate(${EAR_TILT[mood]}) scale(.7)`} d="M-8 7C-9.5-3-7-10-1.5-14.5C0-15.8 2-15.6 3.2-14.2C8-9 10-2 8.5 7C4 10-4 10-8 7Z" fill={HONEY} />
          <Brow mood={mood} />
          <Eye mood={mood} />
          <ellipse cx="21" cy="62" rx="1.7" ry="2.3" transform="rotate(24 21 62)" fill={INK} />
          <Mouth mood={mood} />
        </g>
        {/* Sockel */}
        <rect x="27" y="98" width="73" height="16" rx="8" fill={CHESTNUT} />
      </g>
    </svg>
  );
}
