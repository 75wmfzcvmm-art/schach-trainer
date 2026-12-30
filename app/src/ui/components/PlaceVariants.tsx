import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight, Pause, Play, AlertTriangle } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import type { Side } from "../../core/types";
import type { PlaceVariant } from "../variants";
import { Button } from "./Button";
import { MiniBoard } from "./MiniBoard";

const FIGUR: Record<string, string> = { N: "S", B: "L", R: "T", Q: "D", K: "K" };
const deutsch = (san: string) => san.replace(/[NBRQK]/g, c => FIGUR[c]);
export const STEP_MS = 900;

/** Züge mit Nummer: „1.e4“, „1…e5“, „2.Sf3“ (deutsche Figurenbuchstaben). */
export function moveNames(uci: string[]): string[] {
  const g = new Chess();
  const out: string[] = [];
  for (const [i, m] of uci.entries()) {
    let san: string;
    try { san = g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }).san; } catch { break; }
    out.push(`${Math.floor(i / 2) + 1}${i % 2 ? "…" : "."}${deutsch(san)}`);
  }
  return out;
}

/** Knopfnamen: der erste Zug, an dem sich die Linie von allen anderen am Ort unterscheidet; bei Gleichheit mit dem Zug davor. */
export function chipNames(items: PlaceVariant[]): string[] {
  const parts = items.map(x => {
    let k = 1;
    while (k < x.line.length && items.some(o => o !== x && x.line.slice(0, k).every((m, i) => o.line[i] === m))) k++;
    return moveNames(x.line.slice(0, k));
  });
  const names = parts.map(p => p.at(-1) ?? "");
  const long = names.map((n, i) => {
    const same = parts.filter((_, k) => names[k] === n);
    if (same.length < 2) return n;
    // Gleicher letzter Zug: den Zug davorstellen, an dem sich diese Linien trennen.
    let d = 0;
    while (d < parts[i].length - 1 && same.every(p => p[d] === parts[i][d])) d++;
    return `${parts[i][d]} ${n}`;
  });
  return long.map((n, i) => long.filter(m => m === n).length > 1 ? `${n} (${long.slice(0, i + 1).filter(m => m === n).length})` : n);
}

/** Varianten eines Orts: Knöpfe zum Umschalten, darunter das Brett der gewählten Variante. */
export function PlaceVariants({ items, orientation }: { items: PlaceVariant[]; orientation: Side }) {
  const [pick, setPick] = useState(0);
  const cur = items[Math.min(pick, items.length - 1)];
  const chips = chipNames(items);
  return <div class="pvar">
    {items.length > 1 && <div class="pvar__chips" role="group" aria-label="Varianten an diesem Ort">
      {items.map((x, i) => <button type="button" key={x.id} class="pvar__chip" aria-pressed={x === cur} onClick={() => setPick(i)}>{chips[i]}</button>)}
    </div>}
    <VariantBoard key={cur.id} item={cur} orientation={orientation} />
  </div>;
}

/** Brett mit den Zügen zum Durchblättern oder Abspielen, der Satz der Karte zur Linie, Falle hinter einem Knopf. */
function VariantBoard({ item: { variant, line, text }, orientation }: { item: PlaceVariant; orientation: Side }) {
  const names = moveNames(line);
  const [step, setStep] = useState(line.length);
  const [auto, setAuto] = useState(false);
  const [trap, setTrap] = useState(false);
  useEffect(() => {
    if (!auto) return;
    if (step >= line.length) { setAuto(false); return; }
    const t = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [auto, step]);

  const last = step > 0 ? line[step - 1] : null;
  const move = step > 0 ? names[step - 1] ?? "" : "Grundstellung";
  const go = (n: number) => { setAuto(false); setStep(Math.max(0, Math.min(line.length, n))); };
  return <>
    <div class="pvar__board">
      <MiniBoard moves={line.slice(0, step)} orientation={orientation} focus={last ? [last.slice(0, 2), last.slice(2, 4)] : []}
        label={`Stellung nach ${move}`} />
    </div>
    <div class="pvar__nav">
      <button type="button" class="icon-btn" aria-label="Voriger Zug" disabled={step === 0} onClick={() => go(step - 1)}><ChevronLeft /></button>
      <span class="pvar__move num" aria-live="polite">{move}</span>
      <button type="button" class="icon-btn" aria-label="Nächster Zug" disabled={step === line.length} onClick={() => go(step + 1)}><ChevronRight /></button>
      <Button size="sm" icon={auto ? <Pause /> : <Play />} onClick={() => {
        if (auto) { setAuto(false); return; }
        if (step >= line.length) setStep(0);
        setAuto(true);
      }}>{auto ? "Pause" : "Abspielen"}</Button>
    </div>
    <h4 class="pvar__name">{variant.name}</h4>
    <p class="pvar__plan">{text}</p>
    {trap
      ? <p class="pvar__trap" role="note"><b>Achtung, Falle:</b> {variant.falle}</p>
      : <button type="button" class="pvar__more" onClick={() => setTrap(true)}><AlertTriangle aria-hidden="true" />Achtung, Falle</button>}
  </>;
}
