/** Shop (Entwurf entwurf/figuren/shop.html): Skins für einzelne eigene Figuren kaufen, an- und ablegen. */
import { ChevronLeft, Image } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { loadBlitze, schaetzung } from "../../core/blitze";
import { dayKey } from "../../core/progress";
import { PLATZ, SKINS, buy, platzName, skinById, takeOff, wear, loadSkins, type SkinRole, type SkinState } from "../../core/skins";
import type { Side } from "../../core/types";
import { BlitzIcon, BlitzZahl, zahl } from "../components/Blitz";
import { Button } from "../components/Button";
import { toast } from "../components/Feedback";
import { BLITZ_TEXT } from "../components/Geschenk";
import { skinSvg, type SkinId } from "../skins/art";
import { navigate } from "../router";

type Estimate = { proKarte: number; proWoche: number } | null;
const FILES = "abcdefgh";

/** „Das sind etwa N Karten.“ bis 60 Karten, sonst Wochen (aus den eigenen letzten 14 Tagen, nie weniger als 2). */
export function wochenText(fehlt: number, e: NonNullable<Estimate>): string {
  const karten = Math.ceil(fehlt / Math.max(1, e.proKarte));
  return karten <= 60 ? `Das sind etwa ${karten} Karten.` : `Das sind etwa ${Math.max(2, Math.round(fehlt / Math.max(1, e.proWoche)))} Wochen Training.`;
}

function Figur({ role, side, skin }: { role: SkinRole; side: Side; skin?: string }) {
  return skin && skinById(skin)
    ? <span class="shop__art" dangerouslySetInnerHTML={{ __html: skinSvg(skin as SkinId, side) }} />
    : <piece class={`${side} ${role} shop__art`} />;
}

export interface ShopViewProps {
  balance: number; total: number; skins: SkinState; estimate: Estimate;
  onBuy(platz: string, id: string): void; onWear(platz: string, id: string): void; onTakeOff(platz: string): void;
}

export function ShopView({ balance, total, skins, estimate, onBuy, onWear, onTakeOff }: ShopViewProps) {
  const [sel, setSel] = useState("e2");
  const [look, setLook] = useState<string | null>(null);
  const [side, setSide] = useState<Side>("white");
  const role = PLATZ[sel];
  const cur = look ?? skins.worn[sel] ?? "normal";
  const s = skinById(cur);
  const wornBy = (id: string) => Object.keys(skins.worn).find(p => skins.worn[p] === id);
  const choose = (p: string) => { setSel(p); setLook(null); };

  const files = side === "white" ? [...FILES] : [...FILES].reverse();
  const cell = (p: string, dark: boolean) => (
    <button key={p} type="button" class={`shop__feld${dark ? " shop__feld--dunkel" : ""}`} aria-pressed={p === sel} aria-label={platzName(p)} onClick={() => choose(p)}>
      <Figur role={PLATZ[p]} side={side} skin={p === sel ? (cur === "normal" ? undefined : cur) : skins.worn[p]} />
    </button>
  );

  const has = !!s && skins.owned.includes(s.id);
  const on = (skins.worn[sel] ?? "normal") === cur;
  const other = s ? wornBy(s.id) : undefined;
  const fehlt = s ? s.price - balance : 0;
  let kauf;
  if (on) {
    kauf = <p>{s ? <><b>{s.name}</b> steht als {platzName(sel)} auf deinem Brett.</> : "Wähle einen Skin, dann siehst du ihn gleich auf dem Brett."}</p>;
  } else if (!s) {
    kauf = <><p>Zurück zur normalen Figur. Dein Skin bleibt dir.</p><Button variant="secondary" size="lg" block onClick={() => { onTakeOff(sel); setLook(null); }}>Ablegen</Button></>;
  } else if (has) {
    kauf = <><p>{other ? <><b>{s.name}</b> trägt gerade dein {platzName(other)}.</> : <><b>{s.name}</b> gehört dir.</>}</p>
      <Button variant="primary" size="lg" block onClick={() => { onWear(sel, s.id); setLook(null); }}>{other ? "Hierher wechseln" : "Anlegen"}</Button></>;
  } else if (fehlt > 0) {
    kauf = <>
      <p>Für <b>{s.name}</b> fehlen dir noch {zahl(fehlt)} Blitze.{estimate ? ` ${wochenText(fehlt, estimate)}` : ""}</p>
      <div class="shop__spar" role="progressbar" aria-label="Gespart" aria-valuemin={0} aria-valuemax={s.price} aria-valuenow={balance}>
        <i style={{ transform: `scaleX(${Math.min(1, balance / s.price)})` }} />
      </div>
    </>;
  } else {
    kauf = <><p><b>{s.name}</b> bleibt für immer bei dir.</p>
      <Button variant="primary" size="lg" block onClick={() => { onBuy(sel, s.id); setLook(null); }}>Kaufen für <BlitzZahl n={s.price} /></Button></>;
  }

  const kachel = (id: string, name: string, sub: preact.ComponentChildren) => (
    <button key={id} type="button" class="shop__skin" aria-pressed={id === cur} onClick={() => setLook(id)}>
      <Figur role={role} side={side} skin={id === "normal" ? undefined : id} />
      <span>{name}</span><small>{sub}</small>
    </button>
  );

  return (
    <main class="screen shop">
      <header class="shop__kopf">
        <button type="button" class="icon-btn" aria-label="Zurück zu Heute" onClick={() => navigate("home")}><ChevronLeft /></button>
        <h1 class="title-xl grow">Shop</h1>
        <div class="shop__konto">
          <BlitzZahl n={balance} label="Blitze Guthaben" class="shop__guthaben" />
          <span class="shop__gesamt blitz num" role="img" aria-label={`${zahl(total)} Blitze insgesamt gesammelt`}><BlitzIcon />{zahl(total)} insgesamt gesammelt</span>
        </div>
        <button type="button" class="icon-btn" aria-label="Sammelalbum öffnen" onClick={() => navigate("album")}><Image /></button>
      </header>
      <p class="faint shop__text">{BLITZ_TEXT}</p>
      <div class="shop__brett" role="group" aria-label="Deine Figuren">
        {files.map((f, i) => cell(`${f}2`, i % 2 === 0))}
        {files.map((f, i) => cell(`${f}1`, i % 2 === 1))}
      </div>
      <div class="shop__hinweis">
        <p>Tippe auf eine Figur, um sie zu verkleiden.</p>
        <button type="button" class="shop__seite" onClick={() => setSide(side === "white" ? "black" : "white")}>
          {side === "white" ? "Als Schwarz ansehen" : "Als Weiß ansehen"}
        </button>
      </div>
      <section class="shop__liste">
        <h2 class="title-md">{platzName(sel)}</h2>
        <div class="shop__skins">
          {kachel("normal", "Normal", skins.worn[sel] ? "Immer da" : <span class="shop__mein">Angelegt</span>)}
          {SKINS.filter(x => x.role === role).map(x => kachel(x.id, x.name,
            wornBy(x.id) === sel ? <span class="shop__mein">Angelegt</span>
              : skins.owned.includes(x.id) ? <span class="shop__mein">Gehört dir</span>
                : <BlitzZahl n={x.price} />))}
        </div>
      </section>
      <section class="shop__kauf" aria-live="polite">{kauf}</section>
    </main>
  );
}

export function ShopScreen() {
  const [data, setData] = useState<{ balance: number; total: number; skins: SkinState; estimate: Estimate } | null>(null);
  const laden = () => Promise.all([loadBlitze(), loadSkins()]).then(([b, skins]) =>
    setData({ balance: b.guthaben, total: b.gesamt, skins, estimate: schaetzung(b, dayKey(new Date())) }));
  useEffect(() => { void laden(); }, []);
  if (!data) return <main class="screen shop" aria-busy="true" />;
  const nach = (p: Promise<unknown>, msg: string) => p.then(laden).then(() => toast(msg), () => toast("Das hat nicht geklappt. Versuch es noch einmal."));
  return <ShopView {...data}
    onBuy={(p, id) => void nach(buy(p, id).then(r => { if (!r) throw new Error("kauf"); }), `${skinById(id)?.name} gehört dir`)}
    onWear={(p, id) => void nach(wear(p, id), `${skinById(id)?.name} angelegt`)}
    onTakeOff={p => void nach(takeOff(p), "Skin abgelegt")} />;
}
