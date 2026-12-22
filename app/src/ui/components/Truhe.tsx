/** Wochen-Truhe auf „Heute“: Fortschritt der Woche, Öffnen mit Belohnung. */
import { useState } from "preact/hooks";
import { openChest, type ChestReward, type ChestStatus } from "../../core/chest";
import { skinSvg, type SkinId } from "../skins/art";
import { BlitzIcon, zahl } from "./Blitz";
import { Button } from "./Button";
import { Konfetti } from "./Effekte";

function TruheBild({ offen = false, class: cls = "" }: { offen?: boolean; class?: string }) {
  return (
    <svg class={`truhe__bild${offen ? " truhe-buehne--offen" : ""}${cls ? ` ${cls}` : ""}`} viewBox="0 0 120 100" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="91" rx="40" ry="5" fill="var(--line-strong)" />
      <path d="M20 50h80v33a7 7 0 0 1-7 7H27a7 7 0 0 1-7-7z" fill="var(--brass-deep)" stroke="var(--brass-ink)" stroke-width="3" stroke-linejoin="round" />
      <path d="M34 51v38M86 51v38" stroke="var(--brass)" stroke-width="5" opacity=".7" />
      <path d="M20 76h80" stroke="var(--brass)" stroke-width="4" opacity=".7" />
      <rect x="49" y="56" width="22" height="19" rx="4" fill="var(--brass)" stroke="var(--brass-ink)" stroke-width="3" />
      <circle cx="60" cy="64" r="3" fill="var(--brass-ink)" />
      <g class="truhe__deckel">
        <path d="M16 50V39C16 25 31 17 60 17s44 8 44 22v11z" fill="var(--brass-deep)" stroke="var(--brass-ink)" stroke-width="3" stroke-linejoin="round" />
        <path d="M16 42h88v8H16z" fill="var(--brass)" stroke="var(--brass-ink)" stroke-width="3" stroke-linejoin="round" />
        <path d="M34 24v18M86 24v18" stroke="var(--brass)" stroke-width="5" opacity=".7" />
        <rect x="51" y="37" width="18" height="15" rx="3" fill="var(--brass)" stroke="var(--brass-ink)" stroke-width="3" />
      </g>
    </svg>
  );
}

export interface TruheProps {
  status: ChestStatus;
  /** Nach „Super“: Startseite (Daten) neu laden. */
  onReload?: () => void;
}

export function Truhe({ status, onReload }: TruheProps) {
  const [geoeffnet, setGeoeffnet] = useState(false);
  const [reward, setReward] = useState<ChestReward | null>(null);
  const [busy, setBusy] = useState(false);
  const offen = status.opened || geoeffnet;
  const bereit = status.ready && !offen;
  const tage = Array.from({ length: 7 }, (_, i) => i < Math.min(status.days, 7));

  const oeffnen = async () => {
    if (busy || !bereit) return;
    setBusy(true);
    const r = await openChest(new Date()).catch(() => null);
    setBusy(false);
    if (r) {
      setGeoeffnet(true);
      setReward(r);
    } else {
      onReload?.();
    }
  };

  const schliessen = () => {
    setReward(null);
    onReload?.();
  };

  const originX = typeof window === "undefined" ? 195 : window.innerWidth / 2;
  const originY = typeof window === "undefined" ? 300 : window.innerHeight * 0.42;

  return (
    <>
      <section class={`panel truhe-karte${bereit ? " truhe-karte--bereit" : ""}`} aria-labelledby="truhe-titel">
        <div class="truhe-karte__kopf">
          <h2 id="truhe-titel" class="title-md">Wochen-Truhe</h2>
          <TruheBild class={`truhe__bild--kompakt${bereit ? " truhe__bild--wackeln" : ""}`} />
        </div>
        {offen ? (
          <p class="muted truhe-karte__warte">Nächste Truhe ab Montag</p>
        ) : (
          <>
            <div class="truhe__tage" role="img" aria-label={`${status.days} von ${status.need} Tagen diese Woche trainiert`}>
              {tage.map((an, i) => <span key={i} class={`truhe__tag${an ? " truhe__tag--an" : ""}`} />)}
            </div>
            <div class="truhe-karte__zeile">
              <span class="truhe__stand num">{status.days} von {status.need} Tagen</span>
              {bereit && (
                <Button variant="primary" size="sm" disabled={busy} onClick={() => void oeffnen()}>Truhe öffnen</Button>
              )}
            </div>
          </>
        )}
      </section>

      {reward && (
        <div class="truhe-ebene" role="dialog" aria-modal="true" aria-label="Wochen-Truhe">
          <div class="truhe-licht" aria-hidden="true" />
          <div class="truhe-ebene__buehne">
            <span class="truhe-ebene__truhe" aria-hidden="true">
              <TruheBild offen class="truhe__bild--gross" />
            </span>
            <div class="truhe-belohnung" aria-live="polite">
              {reward.kind === "skin" ? (
                <>
                  <span class="shop__art truhe-belohnung__skin" dangerouslySetInnerHTML={{ __html: skinSvg(reward.id as SkinId, "white") }} />
                  <p class="section-title">Neuer Skin</p>
                  <h2 class="title-lg">{reward.name}</h2>
                  <p class="muted">Gehört jetzt dir. Lege ihn im Shop an.</p>
                </>
              ) : (
                <>
                  <span class="truhe-belohnung__blitze num" role="img" aria-label={`${zahl(reward.n)} Blitze`}>
                    <BlitzIcon />+{zahl(reward.n)}
                  </span>
                  <h2 class="title-lg">Blitze</h2>
                </>
              )}
            </div>
            <Button variant="primary" size="lg" block onClick={schliessen}>Super</Button>
          </div>
          <Konfetti count={44} originX={originX} originY={originY} />
        </div>
      )}
    </>
  );
}
