import { Chess } from "chess.js";
import { useState } from "preact/hooks";
import type { Variant, Variants } from "../variants";

const FIGUR: Record<string, string> = { N: "S", B: "L", R: "T", Q: "D", K: "K" };
const deutsch = (san: string) => san.replace(/[NBRQK]/g, c => FIGUR[c]);

/** „1.e4 e5 2.Sf3 Sc6 3.Lc4“ aus UCI-Zügen ab der Grundstellung. */
export function movesText(uci: string[]): string {
  const g = new Chess();
  const out: string[] = [];
  for (const [i, m] of uci.entries()) {
    let san: string;
    try { san = g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }).san; } catch { break; }
    out.push(i % 2 === 0 ? `${i / 2 + 1}.${deutsch(san)}` : deutsch(san));
  }
  return out.join(" ");
}

const FRAGEN: [keyof Variant, string][] = [["worum", "Worum geht es?"], ["ziel", "Dein Ziel"], ["gegner", "Was der Gegner will"], ["falle", "Die wichtigste Falle"]];

function Steckbrief({ v, open, onToggle }: { v: Variant; open: boolean; onToggle: (open: boolean) => void }) {
  const [mixup, setMixup] = useState(false);
  return <details class="vguide__card" id={`variante-${v.id}`} open={open} onToggle={e => onToggle((e.currentTarget as HTMLDetailsElement).open)}>
    <summary>{v.name}</summary>
    <dl>{FRAGEN.map(([k, t]) => <div key={k}><dt>{t}</dt><dd>{v[k] as string}</dd></div>)}</dl>
    {v.verwechslung && (mixup
      ? <p class="vguide__mixup">{v.verwechslung}</p>
      : <button type="button" class="vguide__more" onClick={() => setMixup(true)}>Nicht verwechseln mit …</button>)}
  </details>;
}

/** Wo sich die Varianten trennen, und je Variante ein Steckbrief. */
export function VariantGuide({ data }: { data: Variants }) {
  const [open, setOpen] = useState<string | null>(null);
  const name = (id: string) => data.variants.find(v => v.id === id)?.name ?? id;
  const go = (id: string) => {
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(`variante-${id}`)?.scrollIntoView?.({ block: "nearest" }));
  };
  return <div class="vguide">
    {data.landkarte.length > 0 && <section aria-labelledby="vguide-map">
      <h3 id="vguide-map">Wo sich die Wege trennen</h3>
      {data.landkarte.map(f => <div class="vguide__fork" key={f.nach.join()}>
        <p class="vguide__line">{movesText(f.nach)}</p>
        <ul>{f.zweige.map(z => <li key={z.zug}>
          <button type="button" onClick={() => go(z.variante)}><b>{z.san}</b> <span>{name(z.variante)}</span></button>
        </li>)}</ul>
      </div>)}
    </section>}
    <section aria-labelledby="vguide-list">
      <h3 id="vguide-list">Die Varianten</h3>
      {data.variants.map(v => <Steckbrief key={v.id} v={v} open={open === v.id} onToggle={o => setOpen(o ? v.id : open === v.id ? null : open)} />)}
    </section>
  </div>;
}
