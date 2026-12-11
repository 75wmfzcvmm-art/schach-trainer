import { splitSquares } from "../../core/squares";

/** Text mit hervorgehobenen Feldnamen – passend zum Ring auf dem Brett. */
export function SquareText({ text }: { text: string }) {
  return <>{splitSquares(text).map(p => (typeof p === "string" ? p : <b class="sq-ref">{p.square}</b>))}</>;
}
