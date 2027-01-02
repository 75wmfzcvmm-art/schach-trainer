import { LINES } from "../../core/config";
import type { TopLines } from "../../core/topLines";

/** Was der letzte freie Zug an der Bewertung geändert hat. */
export interface LineChange { move: string; before?: string; after?: string }

/** Letzter freier Zug mit „vorher → jetzt“, steht in der Zugleiste statt der Zugnummer. */
export function ChangeInfo({ change }: { change: LineChange }) {
  const { move, before, after } = change;
  return (
    <span class="train__navzug">
      <strong>{move}</strong>
      {after
        ? <span class="num" role="img" aria-label={before ? `Bewertung vorher ${before}, jetzt ${after}` : `Bewertung ${after}`}>{before ? `${before} → ${after}` : after}</span>
        : <span aria-hidden="true">…</span>}
    </span>
  );
}

/**
 * Die drei besten Linien der gezeigten Stellung, wie in einer Partieanalyse. Solange neu gerechnet wird,
 * stehen die alten Linien blass da: Die Höhe bleibt gleich, nichts springt.
 */
export function EngineLines({ top, fen, title }: { top: TopLines | null; fen: string; /** Überschrift mit Tiefe (nur wo Platz ist). */ title?: boolean }) {
  const stale = top?.fen !== fen;
  const rows = Array.from({ length: LINES.count }, (_, i) => top?.lines[i]);
  return (
    <section class={`linien${stale ? " linien--alt" : ""}`} aria-label="Die besten Züge" aria-busy={stale}>
      {title && <p class="linien__kopf"><strong>Die besten Züge</strong>{!stale && top.depth > 0 && <span class="faint num">Tiefe {top.depth}</span>}</p>}
      {top?.end && !stale
        ? <p class="linien__ende">{top.end}</p>
        : <ol class="linien__liste">
            {rows.map((l, i) => (
              <li key={i} class="linien__zeile">
                {l && <>
                  <span class={`linien__wert num${l.whiteWin >= 0.5 ? "" : " linien__wert--schwarz"}`}>{l.text}</span>
                  <span class="linien__zuege"><strong>{l.first}</strong> {l.rest}</span>
                </>}
              </li>
            ))}
          </ol>}
    </section>
  );
}
