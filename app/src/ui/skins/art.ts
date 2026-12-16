/* Figuren-Skins als SVG-Text (Raster 45 × 45): „Gambis Familie“ für Bauer, Springer, Läufer, Turm;
   „Mischung“ (Grundfigur plus Kostüm) für Dame und König. Übernommen aus dem Entwurf. */

export type Role = "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";
export type Side = "white" | "black";

export type SkinId =
  | "pawn-knappe"
  | "pawn-koch"
  | "pawn-pirat"
  | "pawn-astronaut"
  | "pawn-feuerwehr"
  | "knight-einhorn"
  | "knight-ritterross"
  | "bishop-zauberer"
  | "bishop-biene"
  | "rook-leuchtturm"
  | "rook-burgturm"
  | "queen-zauberin"
  | "queen-meer"
  | "king-krone"
  | "king-winter";

export const SKIN_ART: Record<SkinId, { h: string; d: string; a: string; b: string }> = {
  "pawn-knappe": { h: "#fffaf0", d: "#34507f", a: "#3f7fd0", b: "#c3cedb" },
  "pawn-koch": { h: "#fffaf0", d: "#3a4f78", a: "#d8433b", b: "#ffffff" },
  "pawn-pirat": { h: "#fffaf0", d: "#33466f", a: "#d8433b", b: "#ffd257" },
  "pawn-astronaut": { h: "#f4f7fb", d: "#3b4c6b", a: "#ee7d31", b: "#a9dcff" },
  "pawn-feuerwehr": { h: "#fffaf0", d: "#3a4a68", a: "#d8342c", b: "#ffd257" },
  "knight-einhorn": { h: "#fffafc", d: "#54407e", a: "#f07ab4", b: "#a77bea" },
  "knight-ritterross": { h: "#f1dfc3", d: "#573c30", a: "#d8342c", b: "#c3cedb" },
  "bishop-zauberer": { h: "#fffaf0", d: "#2b3f7a", a: "#3a6fd8", b: "#ffd257" },
  "bishop-biene": { h: "#ffe9a3", d: "#4b3a1c", a: "#f5b82e", b: "#cfeaff" },
  "rook-leuchtturm": { h: "#fffaf2", d: "#33415e", a: "#d8433b", b: "#ffe27a" },
  "rook-burgturm": { h: "#dcdfe3", d: "#4a5361", a: "#4c9a5a", b: "#9a683d" },
  "queen-zauberin": { h: "#fffaf0", d: "#46317a", a: "#8551cf", b: "#ffd257" },
  "queen-meer": { h: "#d9f5ee", d: "#17555f", a: "#1ea596", b: "#ff8d78" },
  "king-krone": { h: "#fffaf0", d: "#34406b", a: "#c9332f", b: "#ffc83d" },
  "king-winter": { h: "#eef6ff", d: "#2c4a78", a: "#4b8fdc", b: "#a5dcff" },
};

/* Grundfiguren (cburnett, GPLv2+), wie in der App. */
const BASE_PIECE: Record<string, string> = {
  "white-pawn": `<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>`,
  "white-bishop": `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g>`,
  "white-knight": `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#fff"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#000"/></g>`,
  "white-rook": `<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g>`,
  "white-queen": `<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g>`,
  "white-king": `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g>`,
  "black-pawn": `<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>`,
  "black-bishop": `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#000" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#ececec" stroke-linejoin="miter"/></g>`,
  "black-knight": `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#000"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#000"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#ececec" stroke="#ececec"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#ececec" stroke="none"/></g>`,
  "black-rook": `<g fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zm3.5-7l1.5-2.5h17l1.5 2.5h-20zm-.5 4v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21m-20-4h19m-18-2h17m-17-13h17M11 14h23" fill="none" stroke="#ececec" stroke-width="1" stroke-linejoin="miter"/></g>`,
  "black-queen": `<g fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g stroke="none"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0m-23 3a35 35 1 0 0 24 0" fill="none" stroke="#ececec"/></g>`,
  "black-king": `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#000" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#000"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9" stroke="#ececec"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#ececec"/></g>`,
};

/* Skin mit Rolle; h = heller Körper, d = dunkler Körper, a = Hauptfarbe, b = Zweitfarbe */
interface Skin {
  id: SkinId;
  role: Role;
  h: string;
  d: string;
  a: string;
  b: string;
}
type Teil = (s: Skin, c: string, side: Side) => string;

const INK = "#1b2a44";
let gid = 0; // Zähler für eindeutige clipPath-IDs
const line = (w = 1.7, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const star = (x: number, y: number, r: number, f = "#ffd257") => `<path fill="${f}" d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z"/>`;
const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" aria-hidden="true" focusable="false">${body}</svg>`;

const eyes = (x: number, y: number, side: Side, gap = 3.1) => {
  const f = side === "white" ? INK : "#fff";
  return `<ellipse cx="${x - gap}" cy="${y}" rx="1.35" ry="1.9" fill="${f}"/><ellipse cx="${x + gap}" cy="${y}" rx="1.35" ry="1.9" fill="${f}"/>`;
};
const foot = (c: string) => `<path d="M11 40h23c2 0 1.800-5-1.500-5h-20c-3.300 0-3.500 5-1.500 5z" fill="${c}" ${line()}/>`;
const CROWN_Q = "M11.500 15.500L7.500 6.500 15 10.500 17.500 4 22.500 9.500 27.500 4 30 10.500 37.500 6.500 33.500 15.500Q22.500 19 11.500 15.500Z";
const CROWN_K = "M12.500 17C7 9.500 15 6 22.500 11 30 6 38 9.500 32.500 17Q22.500 20.500 12.500 17Z";
const MITRE = "M22.500 6.500c6.300 4.500 9 9.500 9 13.700 0 4.600-4 6.800-9 6.800s-9-2.200-9-6.800c0-4.200 2.700-9.200 9-13.700z";
const ROOKTOP = "M10.500 17.500V7h5.500v4h3.800V7h5.400v4H29V7h5.500v10.500Q22.500 21 10.500 17.500Z";
const HORSE = "M14.500 35.500c0-7 6.500-9 6.200-13.500-2.200 2-4.700 2.200-6.700 4.200-2.200 2.200-6.500 1-6.800-2-.2-2.200 4-8.200 5.300-11.700l-.5-6.500 5.300 3.500c1-.6 2.200-.9 3.700-.8 10.500.7 13.500 11.300 12 26.800z";

const FAMILIE: Record<Role, Teil> = {
  pawn: (s, c, side) => `<path d="M15.500 36c.6-5.500 3-7.500 3.500-11h7c.5 3.500 2.900 5.500 3.500 11z" fill="${s.id === "pawn-koch" ? s.b : s.a}" ${line()}/>${foot(c)}<circle cx="22.500" cy="17.500" r="8" fill="${c}" ${line()}/>${eyes(22.5, 18.5, side)}`,
  knight: (s, c, side) => `<path d="M21 8.500c5-4 10-1.500 10.500 1.500 4.500.5 6.500 5 5 8 3 3 2.500 7.500.5 9.500 1 3.500 0 6-1 8H26z" fill="${s.a}" ${line()}/><path d="${HORSE}" fill="${c}" ${line()}/>${foot(c)}<ellipse cx="17.300" cy="15.500" rx="1.500" ry="2" fill="${side === "white" ? INK : "#fff"}"/><circle cx="9.800" cy="23.500" r=".9" fill="${side === "white" ? INK : "#fff"}"/>`,
  bishop: (s, c) => `<path d="M15.500 36c.4-4.500 2.500-6.500 3-10h8c.5 3.500 2.600 5.500 3 10z" fill="${s.a}" ${line()}/>${foot(c)}<path d="${MITRE}" fill="${c}" ${line()}/><circle cx="22.500" cy="5.300" r="2.500" fill="${s.b}" ${line(1.500)}/>`,
  rook: (_s, c) => `<path d="M13 36l1.700-19h15.600L32 36z" fill="${c}" ${line()}/>${foot(c)}<path d="${ROOKTOP}" fill="${c}" ${line()}/>`,
  queen: (s, c, side) => `<path d="M12.500 36c1.500-5 4.500-7 5-11h10c.5 4 3.500 6 5 11z" fill="${s.a}" ${line()}/>${foot(c)}<circle cx="22.500" cy="20" r="7.800" fill="${c}" ${line()}/>${eyes(22.5, 21.5, side)}`,
  king: (s, c) => `<path d="M11.500 36c.5-6 3-8 3.500-11h15c.5 3 3 5 3.500 11z" fill="${s.a}" ${line()}/>${foot(c)}<path d="M14 15h17v7.500q0 6-8.500 6t-8.500-6z" fill="${c}" ${line()}/>`,
};
const FELL = "M14 22.500q4 1.800 8.500.3 4.500 1.500 8.500-.3c.5 6-3.500 10-8.500 11.500-5-1.500-9-5.500-8.500-11.500z";
const kreuz = (c: string) => `<path d="M22.500 2.500V10M19 5.500h7" fill="none" ${line(4.600)}/><path d="M22.500 2.500V10M19 5.500h7" fill="none" ${line(2, c)}/>`;
const perlen = (c: string) => [[7.5, 6.5], [17.5, 4], [27.5, 4], [37.5, 6.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.100" fill="${c}" ${line(1.300)}/>`).join("");
const TEILE: Record<SkinId, Teil> = {
  "pawn-knappe": (s) => `<path d="M14.300 16.500C13.500 6.500 31.500 6.500 30.700 16.500Q22.500 13.500 14.300 16.500Z" fill="${s.b}" ${line()}/><path d="M22.500 9.500v4.500" ${line(1.500)}/>`,
  "pawn-koch": (s) => `<path d="M15.500 13.500C10 11.500 13 5 17.500 6.500 19 2.800 26 2.800 27.500 6.500 32 5 35 11.500 29.500 13.500Q22.500 16 15.500 13.500Z" fill="${s.b}" ${line()}/><path d="M17 26h11l-5.500 5z" fill="${s.a}" ${line(1.300)}/>`,
  "pawn-pirat": (s, _c, side) => `<path d="M30 12.500l6-2-1.500 6z" fill="${s.a}" ${line(1.400)}/><path d="M14.400 15.500C13.500 6 31.500 6 30.600 15.500Q22.500 12 14.400 15.500Z" fill="${s.a}" ${line()}/><path d="M15 15l15 5" ${line(1.300, side === "white" ? INK : "#fff")}/><circle cx="25.700" cy="18.500" r="2.700" fill="${INK}" stroke="${side === "white" ? INK : "#fff"}" stroke-width=".9"/>`,
  "pawn-astronaut": (s) => `<circle cx="22.500" cy="17" r="10.200" fill="${s.b}" fill-opacity=".38" ${line()}/><path d="M16 13q2-4 6-4.500" fill="none" ${line(1.700, "#fff")}/><path d="M17.500 30.500h10" ${line(2.600, "#fff")}/>`,
  "pawn-feuerwehr": (s) => `<path d="M15 14C15 4.500 30 4.500 30 14l3.500 2Q22.500 12.500 11.500 16z" fill="${s.a}" ${line()}/><path d="M20 7.500h5v3.500l-2.500 1.800L20 11z" fill="${s.b}" ${line(1.100)}/><path d="M17 31.500h11" ${line(2.300, s.b)}/>`,
  "knight-einhorn": (s) => `<path d="M14.200 8.500L6.500.8 18 6.800z" fill="#ffd257" ${line(1.400)}/><path d="M27 11c4.500 3.500 6 8.500 5.800 14" fill="none" ${line(2.800, s.b)}/>`,
  "knight-ritterross": (s) => `<path d="M13 12.500L18.500 10l3 5.500-8 9.500c-2 1.800-5.300.3-5.500-2z" fill="${s.b}" ${line(1.500)}/><path d="M14.300 17l3-2.200" ${line(2.200)}/><path d="M17.500 9C17 .5 27 0 30 4.500 26 4 22.500 6 21.500 9.500Z" fill="${s.a}" ${line(1.500)}/>`,
  "bishop-zauberer": (s, _c, side) => `<path d="M14 17.500c.8-4 3.500-7.700 8.500-11 5 3.300 7.700 7 8.500 11q-8.500 2.500-17 0z" fill="${s.a}" ${line()}/><path d="M27 10.500l-3.500 5" ${line(1.700)}/>${star(19.6, 14, 2.6)}<path d="M15 23.500q7.500 2 15 0c0 5-3 8.500-7.500 10.500-4.500-2-7.500-5.500-7.500-10.500z" fill="#fff" ${line(1.500)}/>${eyes(22.5, 21, side)}`,
  "bishop-biene": (s, _c, side) => `<ellipse cx="11.500" cy="27" rx="5" ry="3.600" transform="rotate(25 11.500 27)" fill="${s.b}" ${line(1.400)}/><ellipse cx="33.500" cy="27" rx="5" ry="3.600" transform="rotate(-25 33.500 27)" fill="${s.b}" ${line(1.400)}/><path d="M16.800 30.800h11.400" ${line(2.800)}/><path d="M17 12.500q5.500 2.500 11 0l2 4q-7.500 3-15 0z" fill="${side === "white" ? INK : s.a}"/><path d="M27.300 9.700l-3 4.500" ${line(1.700, side === "white" ? "#fff" : INK)}/>${eyes(22.5, 21.5, side)}`,
  "rook-leuchtturm": (s, _c, side) => `<path d="M14.700 19.200q7.800 2 15.600 0l.3 3.600H14.400zM13.900 29h17.200l.4 4.500H13.500z" fill="${s.a}"/><path d="M13 36l1.700-17M32 36l-1.700-17" ${line()}/><rect x="17.500" y="12.200" width="10" height="5" rx="1.500" fill="${s.b}" ${line(1.300)}/>${eyes(22.5, 25.800, side)}`,
  "rook-burgturm": (s, _c, side) => `<path d="M14.300 22c3-1 2.500 3 5 3s1.500 4-1 4 0 4-4.500 5.500z" fill="${s.a}" ${line(1.200)}/><path d="M22 36v-3.500a3 3 0 0 1 6 0V36z" fill="${s.b}" ${line(1.300)}/><path d="M13.500 14.500h4M27 14.500h4.500" ${line(1.300)}/>${eyes(23.5, 24.5, side)}`,
  "queen-zauberin": (s) => `<path d="${CROWN_Q}" fill="${s.b}" ${line()}/>${perlen(s.a)}${star(22.5, 32, 3)}`,
  "queen-meer": (s) => `<path d="${CROWN_Q}" fill="${s.b}" ${line()}/>${perlen("#fff")}<path d="M16.500 31q3 2.500 6 0t6 0" fill="none" ${line(1.900, "#fff")}/>`,
  "king-krone": (s, _c, side) => `<path d="${FELL}" fill="#fff" ${line(1.500)}/>${kreuz(s.b)}<path d="${CROWN_K}" fill="${s.b}" ${line()}/><circle cx="22.500" cy="15" r="1.900" fill="${s.a}" ${line(1)}/>${eyes(22.5, 21.2, side)}`,
  "king-winter": (s, _c, side) => `<path d="M13 28.500q9.500 5 19 0l1 4q-10.500 5-21 0z" fill="#fff" ${line(1.500)}/>${kreuz("#fff")}<path d="${CROWN_K}" fill="${s.b}" ${line()}/>${star(22.5, 15, 3, "#fff")}${eyes(22.5, 22.500, side)}`,
};

/* Hell = Elfenbein, dunkel = Nachtblau: nie Hautfarben. Dunkle Seite dämpft auch Kleidung und Bart. */
const dim = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, #16233f)`;
const familie = (s: Skin, side: Side): string => {
  if (side === "white") return svg(FAMILIE[s.role](s, s.h, side) + TEILE[s.id](s, s.h, side));
  const n = { ...s, a: dim(s.a, 72), b: dim(s.b, 84) };
  return svg((FAMILIE[s.role](n, s.d, side) + TEILE[s.id](n, s.d, side)).replaceAll(/(<path d="(?:M14 22.500|M15 23.5|M13 28.5)[^>]*fill=")#fff/g, "$1#b4c3dc"));
};

/* ---------- Mischung für Dame und König: normale Grundfigur, Verkleidung wie „Gambis Familie“ ---------- */
const KOSTUEM_MISCH: Partial<Record<Role, (s: Skin) => string>> = {
  king: (s) => `
    <rect x="0" y="13" width="45" height="16.500" fill="${s.b}"/><rect x="0" y="29" width="45" height="12" fill="${s.a}"/>
    <path d="M11.500 30c5.500-3 15.500-3 21 0" fill="none" stroke="${s.id === "king-winter" ? "#fff" : "#fff"}" stroke-width="3.400"/>`,
  queen: (s) => `<rect x="0" y="0" width="45" height="26" fill="${s.b}"/><rect x="0" y="26" width="45" height="15" fill="${s.a}"/>`,
};
const MISCH_OBEN: Partial<Record<SkinId, (s: Skin, side: Side) => string>> = {
  "king-krone": (s, side) => `<path d="M17.300 27.300q5.200 2 10.400 0c0 4.200-2.400 6.800-5.200 7.800-2.800-1-5.200-3.600-5.200-7.800z" fill="${side === "white" ? "#fff" : "#b4c3dc"}" ${line(1.300, "#000")}/>${eyes(22.5, 24.800, side, 3.300)}<circle cx="22.500" cy="18.500" r="1.700" fill="${s.a}" ${line(1, "#000")}/>`,
  "king-winter": (_s, side) => `${star(22.5, 34.300, 2.800, "#fff")}${eyes(22.5, 25, side, 3.300)}<circle cx="22.500" cy="18.500" r="1.600" fill="#fff" ${line(1, "#000")}/>`,
  "queen-zauberin": (_s, side) => `${star(22.5, 35.300, 2.900)}${eyes(22.5, 29.300, side, 3.200)}`,
  "queen-meer": (_s, side) => `<path d="M16.500 35.200q3 2.200 6 0t6 0" fill="none" ${line(1.700, "#fff")}/>${eyes(22.5, 29.300, side, 3.200)}`,
};
const PERLEN_Q = [[6, 12], [14, 8.5], [22.5, 7.5], [31, 9], [39, 12]];
/* Schwarz: Die Figur bleibt schwarz, nur Krone, Steine und Saum bekommen Farbe, ungedämpft. */
const SAUM: Partial<Record<Role, string>> = {
  queen: "M0 33.300H11Q22.500 36.300 34 33.300H45V45H0Z",
  king: "M0 33.500H11.500C17 30.500 28 30.500 33.500 33.500H45V45H0Z",
};
const KRONE_SCHWARZ: Partial<Record<Role, (s: Skin) => string>> = {
  queen: (s) => `<path d="M0 0H45V26H36C30 24.600 15 24.600 9 26H0Z" fill="${s.b}"/>`,
  king: () => "",
};
const KNOSPE = "M22.500 25s4.500-7.500 3-10.500c0 0-1-2.500-3-2.500s-3 2.500-3 2.500c-1.500 3 3 10.500 3 10.500";
function mischung(s: Skin, side: Side): string {
  const kostuem = KOSTUEM_MISCH[s.role];
  if (!kostuem) return familie(s, side);
  const id = `zs-m${gid++}`, base = BASE_PIECE[`${side}-${s.role}`], dunkel = side === "black";
  const linien = `<g fill="none">${base.replaceAll(/fill="#(?:fff|000)"/g, 'fill="none"').replace(/<g stroke="none">.*?<\/g>/, "")}</g>`;
  const kleid = dunkel ? `${KRONE_SCHWARZ[s.role]?.(s) ?? ""}<path d="${SAUM[s.role]}" fill="${s.a}"/>` : kostuem(s);
  const knospe = dunkel && s.role === "king" ? `<path d="${KNOSPE}" fill="${s.b}" ${line(1.500, "#000")}/>` : "";
  const kreuzMisch = s.role === "king" ? `<path d="M22.500 11.630V5.500M19.700 8h5.600" fill="none" ${line(3.600, "#000")}/><path d="M22.500 11.630V5.500M19.700 8h5.600" fill="none" ${line(1.800, s.id === "king-winter" ? "#fff" : s.b)}/>` : "";
  const perlenQ = s.role === "queen" ? PERLEN_Q.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600" fill="${s.id === "queen-meer" ? "#fff" : s.b}" ${line(1.300, "#000")}/>`).join("") : "";
  const oben = MISCH_OBEN[s.id]?.(s, side) ?? "";
  return svg(`<defs><clipPath id="${id}">${base.replaceAll(/<\/?g[^>]*>/g, "").replaceAll(/ (?:stroke|fill)(?:-[a-z]+)?="[^"]*"/g, "")}</clipPath></defs>${base}<g clip-path="url(#${id})">${kleid}</g>${linien}${knospe}${kreuzMisch}${perlenQ}${oben}`);
}

/* Skin-SVG für die App: Dame und König als Mischung, alle anderen als Gambis Familie. */
export function skinSvg(id: SkinId, side: Side): string {
  const role = id.split("-")[0] as Role;
  const s: Skin = { id, role, ...SKIN_ART[id] };
  return role === "queen" || role === "king" ? mischung(s, side) : familie(s, side);
}
