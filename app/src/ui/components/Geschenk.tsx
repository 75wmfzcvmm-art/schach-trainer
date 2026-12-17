/** Startgeschenk: vor dem ersten Training angekündigt, danach einmal zu öffnen (Entwurf animation.html). */
import { useEffect, useRef, useState } from "preact/hooks";
import { geschenkAngekuendigt, geschenkFaellig, loadBlitze, oeffneGeschenk } from "../../core/blitze";
import { skinSvg, type SkinId } from "../skins/art";
import { BlitzIcon, zahl } from "./Blitz";
import { Button } from "./Button";
import { Sheet } from "./Feedback";

export const BLITZ_TEXT = "Für jede gelöste Karte. Je länger deine Serie, desto mehr.";
const ZEIGEN: SkinId[] = ["pawn-knappe", "knight-einhorn", "bishop-biene", "queen-meer", "king-winter"];

function Paket({ offen }: { offen: boolean }) {
  return (
    <svg class={`paket${offen ? " paket--offen" : ""}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g stroke="var(--text)" stroke-width="3.5" stroke-linejoin="round">
        <path d="M16 46h68v42q0 5-5 5H21q-5 0-5-5z" fill="var(--sky-deep)" />
        <path d="M42 46h16v47H42z" fill="var(--brass)" />
        <g class="paket__deckel">
          <path d="M50 27C37 4 17 14 28 27zM50 27C63 4 83 14 72 27z" fill="var(--brass)" />
          <path d="M10 27h80v19H10z" fill="var(--sky)" />
          <path d="M42 27h16v19H42z" fill="var(--brass)" />
        </g>
      </g>
    </svg>
  );
}

/** Inhalt des Blatts: erst das Paket, nach dem Öffnen die Blitze. */
export function Geschenk({ onShop, onOpened }: { onShop: () => void; onOpened?: (n: number) => void }) {
  const [summe, setSumme] = useState<number | null>(null);
  const titel = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (summe !== null) titel.current?.focus({ preventScroll: true }); }, [summe]);
  const oeffnen = async () => {
    if (summe !== null) return;
    const n = await oeffneGeschenk();
    // 0: schon geöffnet (z. B. in einem anderen Tab) – keine zweite Gutschrift vortäuschen.
    if (n > 0) setSumme(n);
    onOpened?.(n);
  };
  return (
    <div class={`geschenk stack${summe !== null ? " geschenk--offen" : ""}`}>
      <Paket offen={summe !== null} />
      {summe === null ? (
        <>
          <h2 class="title-md">Dein erstes Training ist geschafft!</h2>
          <p class="muted">Dafür gibt es ein Startgeschenk.</p>
          <Button variant="primary" size="lg" block onClick={() => void oeffnen()}>Geschenk öffnen</Button>
        </>
      ) : (
        <div class="geschenk__auf stack">
          <span class="geschenk__summe num" role="img" aria-label={`${zahl(summe)} Blitze`}><BlitzIcon />{zahl(summe)}</span>
          <h2 class="title-md" tabIndex={-1} ref={titel}>Blitze für dich</h2>
          <p class="muted">{BLITZ_TEXT}</p>
          <div class="geschenk__familie" aria-hidden="true">
            {ZEIGEN.map(id => <span key={id} dangerouslySetInnerHTML={{ __html: skinSvg(id, "white") }} />)}
          </div>
          <p class="muted">Damit verkleidest du deine Figuren.</p>
          <Button variant="primary" size="lg" block onClick={onShop}>Zum Shop</Button>
        </div>
      )}
    </div>
  );
}

/**
 * Karte für „Heute“ und den Abschluss: kündigt das Geschenk an (vor dem ersten Training)
 * oder lässt es öffnen (danach). Nach dem Öffnen verschwindet sie.
 */
/** nur: auf „Heute“ steht das fällige Geschenk oben (ein Tipp), die Ankündigung unten als Hinweis. */
export function GeschenkKarte({ onShop, announce = true, nur }: { onShop: () => void; announce?: boolean; nur?: "faellig" | "angekuendigt" }) {
  const [stand, setStand] = useState<"leer" | "angekuendigt" | "faellig">("leer");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    loadBlitze().then(b => setStand(geschenkFaellig(b) ? "faellig" : geschenkAngekuendigt(b) ? "angekuendigt" : "leer"), () => undefined);
  }, []);
  if (stand === "leer" || (stand === "angekuendigt" && !announce) || (nur && stand !== nur)) return null;
  return (
    <>
      <section class={`geschenk-karte${stand === "faellig" ? " geschenk-karte--faellig" : ""}`}>
        <Paket offen={false} />
        <div class="stack stack--sm">
          <b>{stand === "faellig" ? "Dein Startgeschenk ist da" : "Dein Startgeschenk wartet"}</b>
          {stand === "faellig"
            ? <Button variant="primary" size="sm" onClick={() => setOpen(true)}>Geschenk öffnen</Button>
            : <span class="muted">Löse dein erstes Training, dann darfst du es öffnen.</span>}
        </div>
      </section>
      <Sheet open={open} title="Startgeschenk" onClose={() => { setOpen(false); loadBlitze().then(b => { if (!geschenkFaellig(b)) setStand("leer"); }, () => undefined); }}>
        <Geschenk onShop={() => { setOpen(false); onShop(); }} />
      </Sheet>
    </>
  );
}
