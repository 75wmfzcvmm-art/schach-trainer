import type { Familie, Stufe } from "../../core/erfolge";

/** Eigene Wappen: Liga-Stufen (Holz bis Diamant), Fallen-Siegel und Seiten-Siegel im Sammelalbum.
 *  Reines SVG im 100er-Raster, alles spiegelgleich um die Mittelachse x = 50 gebaut. */

const TIERS = [
  { name: "Holz", rim: ["#e0ad78", "#7a4a20"], face: ["#c08850", "#8e5c2c"], ink: "#4a2a0e", glow: "#f1cfa6" },
  { name: "Bronze", rim: ["#f3b07a", "#8f461a"], face: ["#d98a4a", "#a95c26"], ink: "#4a1e06", glow: "#fbd2ae" },
  { name: "Silber", rim: ["#ffffff", "#8a97a8"], face: ["#dbe2eb", "#9eabbb"], ink: "#2f3f52", glow: "#ffffff" },
  { name: "Gold", rim: ["#fff0a8", "#b47a12"], face: ["#f7c94a", "#d89a18"], ink: "#5a3800", glow: "#fff6cc" },
  { name: "Diamant", rim: ["#e6f9ff", "#2f86bb"], face: ["#8fdcff", "#3aa2dc"], ink: "#0b3a5a", glow: "#ffffff" },
] as const;

/** Klassisches Schild: gerade Oberkante mit runden Ecken, gerade Seiten, unten zur Spitze. */
const SCHILD = "M50 6 H83 Q90 6 90 13 V46 C90 69 73 85 50 95 C27 85 10 69 10 46 V13 Q10 6 17 6 Z";
/** Innenfläche: dasselbe Schild, um die Mitte verkleinert (bleibt damit exakt symmetrisch). */
const INNEN = "translate(50 50) scale(0.84) translate(-50 -50)";

function Zeichen({ tier, ink }: { tier: number; ink: string }) {
  const linie = { fill: "none", stroke: ink, "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" } as const;
  switch (tier) {
    case 0: // Holz: drei Bretter mit zwei Querleisten
      return (
        <g {...linie}>
          <path d="M38 30 V66 M50 30 V66 M62 30 V66" />
          <path d="M33 40 H67 M33 56 H67" stroke-width={3.5} />
        </g>
      );
    case 1: // Bronze: ein Winkel
      return <g {...linie} stroke-width={7}><path d="M33 58 L50 41 L67 58" /></g>;
    case 2: // Silber: zwei Winkel
      return <g {...linie} stroke-width={7}><path d="M33 51 L50 34 L67 51" /><path d="M33 66 L50 49 L67 66" /></g>;
    case 3: // Gold: Krone mit drei Steinen
      return (
        <g fill={ink}>
          <path d="M32 61 L29 37 L41 48 L50 31 L59 48 L71 37 L68 61 Z" stroke={ink} stroke-width={2} stroke-linejoin="round" />
          <rect x="31" y="64" width="38" height="6" rx="2" />
          <circle cx="29" cy="35" r="3.5" /><circle cx="50" cy="29" r="3.5" /><circle cx="71" cy="35" r="3.5" />
        </g>
      );
    default: // Diamant: geschliffener Stein
      return (
        <g {...linie} stroke-width={3.5}>
          <path d="M39 33 H61 L71 44 L50 68 L29 44 Z" fill={ink} fill-opacity={0.18} />
          <path d="M29 44 H71 M39 33 L44 44 L50 68 L56 44 L61 33 M44 44 L50 33 L56 44" />
        </g>
      );
  }
}

/** Wappen einer Liga-Stufe 0–4 (Holz, Bronze, Silber, Gold, Diamant). */
export function LigaWappen({ tier, size = 48, class: cls, gesperrt = false, abzeichen = false }: { tier: number; size?: number; class?: string; gesperrt?: boolean; /** als Errungenschaft: Rand wie die Medaillen, Name steht daneben */ abzeichen?: boolean }) {
  const t = Math.max(0, Math.min(TIERS.length - 1, Math.round(tier)));
  const c = gesperrt ? { ...GESPERRT, name: TIERS[t].name, glow: "#2f3540" } : TIERS[t];
  const id = gesperrt ? "lwx" : `lw${t}`;
  return (
    <svg viewBox={abzeichen ? "-8 -8 116 116" : "0 0 100 100"} width={size} height={size} class={cls} {...(abzeichen ? { "aria-hidden": "true" as const } : { role: "img" as const, "aria-label": `Wappen ${c.name}` })}>
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={c.rim[0]} /><stop offset="1" stop-color={c.rim[1]} /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={c.face[0]} /><stop offset="1" stop-color={c.face[1]} /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity={gesperrt ? 0.12 : 0.45} /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
        <clipPath id={`${id}c`}><path d={SCHILD} transform={INNEN} /></clipPath>
      </defs>
      <path d={SCHILD} fill={`url(#${id}r)`} />
      <path d={SCHILD} transform={INNEN} fill={`url(#${id}f)`} />
      {/* Glanz: obere Hälfte, mittig, an der Innenfläche beschnitten */}
      <ellipse cx="50" cy="8" rx="48" ry="30" fill={`url(#${id}g)`} clip-path={`url(#${id}c)`} />
      {/* Gravur: heller Versatz darunter, dann das Zeichen */}
      <g transform="translate(0 1.6)" opacity="0.5"><Zeichen tier={t} ink={c.glow} /></g>
      <Zeichen tier={t} ink={c.ink} />
      <path d={SCHILD} transform={INNEN} fill="none" stroke={c.rim[1]} stroke-opacity="0.45" stroke-width="1.5" />
      <path d={SCHILD} fill="none" stroke={c.rim[1]} stroke-opacity="0.6" stroke-width="1.5" />
    </svg>
  );
}

/** Siegel für eine gemeisterte Falle: goldener Ring mit Bauer. */
export function FallenSiegel({ size = 56, class: cls }: { size?: number; class?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} class={cls} aria-hidden="true">
      <defs>
        <linearGradient id="fsr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8" /><stop offset="1" stop-color="#b47a12" /></linearGradient>
        <radialGradient id="fsf" cx="0.5" cy="0.32" r="0.75"><stop offset="0" stop-color="#2f4d7d" /><stop offset="1" stop-color="#132240" /></radialGradient>
        <linearGradient id="fsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2bf" /><stop offset="1" stop-color="#f0c457" /></linearGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="url(#fsr)" />
      <circle cx="50" cy="50" r="39" fill="url(#fsf)" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="#f0c457" stroke-opacity="0.35" stroke-width="1.5" />
      <g fill="url(#fsp)">
        <circle cx="50" cy="31" r="8" />
        <rect x="40" y="40" width="20" height="5" rx="2.5" />
        <path d="M43 46 C43 55 39.5 61 35 66 H65 C60.5 61 57 55 57 46 Z" />
        <rect x="31" y="66" width="38" height="7" rx="3" />
      </g>
    </svg>
  );
}

/** 12-zackige Rosette um (cx, cy), außen R, innen r – exakt berechnet. */
function rosette(cx: number, cy: number, R: number, r: number, n = 12): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}
const ROSETTE = rosette(50, 40, 34, 29);

/** Siegel für eine komplette Albumseite: Rosette mit Haken und zwei Bändern. */
export function SeitenSiegel({ size = 22, class: cls }: { size?: number; class?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} class={cls} aria-hidden="true">
      <defs><linearGradient id="ssr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8" /><stop offset="1" stop-color="#c98d1d" /></linearGradient></defs>
      <path d="M34 62 L24 96 L36 89 L44 98 L50 66 Z" fill="#d94b4b" />
      <path d="M66 62 L76 96 L64 89 L56 98 L50 66 Z" fill="#d94b4b" />
      <path d={ROSETTE} fill="url(#ssr)" stroke="#b47a12" stroke-width="1.5" stroke-linejoin="round" />
      <circle cx="50" cy="40" r="22" fill="none" stroke="#5a3800" stroke-opacity="0.25" stroke-width="1.5" />
      <path d="M39 41 L47 49 L62 33" fill="none" stroke="#5a3800" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

/* ---------- Errungenschaften ---------- */


const METALL: Record<Stufe, { rim: [string, string]; kante: string }> = {
  0: { rim: ["#f3b07a", "#8f461a"], kante: "#6e3410" },
  1: { rim: ["#ffffff", "#8a97a8"], kante: "#667386" },
  2: { rim: ["#fff0a8", "#b47a12"], kante: "#8a5c08" },
};
const GESPERRT = { rim: ["#6b7483", "#3c4350"] as [string, string], kante: "#2e343e", face: ["#4b5361", "#2f3540"] as [string, string], ink: "#8a92a0" };

const FARBE: Record<Exclude<Familie, "liga">, [string, string]> = {
  tage: ["#ff8a52", "#c2381a"],
  serie: ["#8d7dff", "#4232bd"],
  fallen: ["#36c99a", "#127255"],
  gemeistert: ["#56b1ff", "#1d5cb6"],
  blitze: ["#ffb13d", "#c76a06"],
  treue: ["#f06aa5", "#a1215c"],
  eroeffnungen: ["#2fcfe2", "#0d7c8c"],
  grundlagen: ["#a3d36b", "#4c871d"],
};


/** Lorbeer für Gold: linker Zweig aus berechneten Blättern, der rechte ist gespiegelt. */
const LORBEER = Array.from({ length: 8 }, (_, i) => {
  const a = ((104 + i * 13) * Math.PI) / 180;   // von unten links nach oben links
  const x = 50 + 52 * Math.cos(a), y = 52 + 52 * Math.sin(a);
  const winkel = (a * 180) / Math.PI + 90 + 28;
  return `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="6.2" ry="2.8" transform="rotate(${winkel.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`;
}).join("");

/** Symbole im 100er-Raster um (50, 50), alle an der Mittelachse ausgerichtet. */
function Symbol({ familie, ink, face }: { familie: Familie; ink: string; face: string }) {
  const s = { fill: "none", stroke: ink, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" } as const;
  switch (familie) {
    case "tage": // Flamme mit Kern
      return <g><path d="M50 22 C55 31 63 36 64 46 C67 43 68 40 68 37 C73 44 74 52 72 58 A22 22 0 0 1 28 58 C26 52 27 44 32 37 C32 40 33 43 36 46 C37 36 45 31 50 22 Z" fill={ink} /><path d="M50 46 C54 52 59 56 59 62 A9 9 0 0 1 41 62 C41 56 46 52 50 46 Z" fill={face} /></g>;
    case "serie": // drei Kettenglieder
      return <g {...s} stroke-width={4.5}><rect x="21" y="43.5" width="22" height="13" rx="6.5" /><rect x="39" y="43.5" width="22" height="13" rx="6.5" /><rect x="57" y="43.5" width="22" height="13" rx="6.5" /></g>;
    case "fallen": // offenes Fangeisen: zwei Backen mit versetzten Zähnen, Gelenke links und rechts
      return <g fill={ink}><rect x="24" y="32" width="52" height="6" rx="3" /><rect x="24" y="62" width="52" height="6" rx="3" /><path d="M27.5 38 H36.5 L32 48 Z" /><path d="M36.5 38 H45.5 L41 48 Z" /><path d="M45.5 38 H54.5 L50 48 Z" /><path d="M54.5 38 H63.5 L59 48 Z" /><path d="M63.5 38 H72.5 L68 48 Z" /><path d="M32.0 62 H41.0 L36.5 52 Z" /><path d="M41.0 62 H50.0 L45.5 52 Z" /><path d="M50.0 62 H59.0 L54.5 52 Z" /><path d="M59.0 62 H68.0 L63.5 52 Z" /><circle cx="23" cy="50" r="5" /><circle cx="77" cy="50" r="5" /><path d="M24 35 L23 50 L24 65 M76 35 L77 50 L76 65" stroke={ink} stroke-width={4} stroke-linecap="round" stroke-linejoin="round" fill="none" /></g>;
    case "gemeistert": // aufgeschlagenes Buch
      return <g><path d="M50 37 C44 32 36 31 27 33 V66 C36 64 44 65 50 69 C56 65 64 64 73 66 V33 C64 31 56 32 50 37 Z" fill={ink} /><path d="M50 37 V69" stroke={face} stroke-width={3} /><path d="M33 43 C38 42 42 43 45 45 M33 51 C38 50 42 51 45 53 M67 43 C62 42 58 43 55 45 M67 51 C62 50 58 51 55 53" stroke={face} stroke-width={2.2} stroke-linecap="round" fill="none" /></g>;
    case "blitze": // Blitz
      return <path d="M55 23 L34 54 H48 L45 77 L66 46 H52 Z" fill={ink} stroke={ink} stroke-width={2} stroke-linejoin="round" />;
    case "treue": // Kalender
      return <g><rect x="29" y="33" width="42" height="37" rx="6" fill={ink} /><rect x="29" y="33" width="42" height="10" rx="5" fill={face} fill-opacity={0.35} /><path d="M40 27 V37 M60 27 V37" stroke={ink} stroke-width={5} stroke-linecap="round" />{[40, 50, 60].flatMap(x => [52, 61].map(y => <circle cx={x} cy={y} r={3} fill={face} />))}</g>;
    case "eroeffnungen": // Verzweigung (Repertoire-Baum)
      return <g><path d="M50 32 V46 M50 46 L33 60 M50 46 L67 60 M50 46 V60" {...s} /><circle cx="50" cy="31" r="6" fill={ink} /><circle cx="33" cy="64" r="6" fill={ink} /><circle cx="50" cy="64" r="6" fill={ink} /><circle cx="67" cy="64" r="6" fill={ink} /></g>;
    default: // Doktorhut
      return <g fill={ink}><path d="M50 30 L77 41 L50 52 L23 41 Z" /><path d="M35 47 V58 C35 64 65 64 65 58 V47 L50 53 Z" /><path d="M71 44 V58" stroke={ink} stroke-width={3} stroke-linecap="round" /><circle cx="71" cy="60" r="3" /></g>;
  }
}

/** Medaille einer Errungenschaft: Metall-Rand nach Stufe (Bronze, Silber, Gold), Farbe nach Familie, Gold mit Lorbeer. Die Liga zeigt ihr Wappen (`ziel` = Liga). */
export function ErfolgWappen({ familie, stufe, ziel = 1, gesperrt = false, size = 72, class: cls }: { familie: Familie; stufe: Stufe; ziel?: number; gesperrt?: boolean; size?: number; class?: string }) {
  if (familie === "liga") return <LigaWappen tier={ziel} gesperrt={gesperrt} abzeichen size={size} class={cls} />;
  const m = gesperrt ? GESPERRT : METALL[stufe];
  const face = gesperrt ? GESPERRT.face : FARBE[familie];
  const ink = gesperrt ? GESPERRT.ink : "#ffffff";
  const id = gesperrt ? "ewx" : `ew${familie}${stufe}`;
  return (
    <svg viewBox="-8 -8 116 116" width={size} height={size} class={cls} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={m.rim[0]} /><stop offset="1" stop-color={m.rim[1]} /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={face[0]} /><stop offset="1" stop-color={face[1]} /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.38" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
      </defs>
      {!gesperrt && stufe === 2 && (
        <g fill="#d9a21e" stroke="#8a5c08" stroke-width="1">
          <g dangerouslySetInnerHTML={{ __html: LORBEER }} />
          <g transform="translate(100 0) scale(-1 1)" dangerouslySetInnerHTML={{ __html: LORBEER }} />
        </g>
      )}
      <circle cx="50" cy="50" r="47" fill={`url(#${id}r)`} stroke={m.kante} stroke-opacity="0.6" stroke-width="1.2" />
      <circle cx="50" cy="50" r="43.5" fill="none" stroke="#fff" stroke-opacity={gesperrt ? 0.1 : 0.45} stroke-width="1.2" />
      <circle cx="50" cy="50" r="38" fill={`url(#${id}f)`} />
      <circle cx="50" cy="50" r="38" fill="none" stroke={m.kante} stroke-opacity="0.5" stroke-width="1.5" />
      <circle cx="50" cy="50" r="33.5" fill="none" stroke="#fff" stroke-opacity={gesperrt ? 0.08 : 0.25} stroke-width="1.2" />
      <path d="M14 46 A36 36 0 0 1 86 46 C70 40 30 40 14 46 Z" fill={`url(#${id}g)`} />
      <g transform="translate(0 1.6)" opacity="0.35"><Symbol familie={familie} ink="#000" face="#000" /></g>
      <Symbol familie={familie} ink={ink} face={face[1]} />
    </svg>
  );
}
