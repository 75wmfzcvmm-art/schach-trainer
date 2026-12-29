import type { Card } from "../../../core/types";

/** Das Wesentliche: warum der Zug gut ist und was man davon hat, dazu echte Gefahren mit eigener Überschrift. */
export function ExplainParts({ parts }: { parts: NonNullable<Card["explainParts"]> }) {
  return (
    <section class="why__kern">
      {parts.why && <p>{parts.why}</p>}
      {parts.gain && <p>{parts.gain}</p>}
      {parts.threat && <div><h3 class="section-title">Was droht</h3><p>{parts.threat}</p></div>}
      {parts.caution && <div><h3 class="section-title">Vorsicht</h3><p>{parts.caution}</p></div>}
    </section>
  );
}
