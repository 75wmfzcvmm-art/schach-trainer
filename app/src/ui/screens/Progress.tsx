import { ChevronLeft, ChevronRight } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { activityGrid, dueForecast, totalSolvedDays } from "../../core/forecast";
import { germanName } from "../../core/names";
import { currentStreak, isMastered, type Progress } from "../../core/progress";
import { weekReview, type WeekReview } from "../../core/weekReview";
import { loadSettings } from "../../core/settings";
import { STAGE_LABEL, type Stage } from "../../core/stage";
import type { Side } from "../../core/types";
import { getCards, getMeta, getStates } from "../../data/db";
import { loadBlitze } from "../../core/blitze";
import { chestStatus, type ChestStatus } from "../../core/chest";
import { loadSkins } from "../../core/skins";
import { albumPages, albumStand } from "../../core/album";
import { erfolgeListe } from "../../core/erfolge";
import { OpeningCharacter } from "../components/OpeningCharacter";
import { Wochenrueckblick } from "../components/Wochenrueckblick";
import { Truhe } from "../components/Truhe";
import { navigate } from "../router";
import { extras, sammlung } from "../features";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { startTraining } from "../training";
import { entryStats } from "../useCatalog";
import "../theme/sammlung.css";

type Cell = ReturnType<typeof activityGrid>[number][number];

export interface ProgressData {
  streak: number;
  solvedDays: number;
  mastered: number;
  total: number;
  forecast: number[];
  today: Date;
  grid: Cell[][];
  entries: { slug: string; name: string; color: Side; stages: Record<Stage, number> }[];
  review: WeekReview;
  chest: ChestStatus;
  album: { filled: number; total: number };
}

const WEEKDAY = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const CELL_TEXT: Record<Cell["state"], string> = { played: "trainiert", frozen: "Serienschutz", missed: "nicht trainiert", before: "vor deinem Start", future: "kommt noch" };
/** Ohne Spielkram gibt es keinen Serienschutz: gerettete Tage gelten als ausgelassen. */
const cellText = (state: Cell["state"]) => (state === "frozen" && !extras.on ? "ausgelassen" : CELL_TEXT[state]);
const STAGE_ORDER: [Stage, string][] = [["mastered", "gemeistert"], ["solid", "sitzen"], ["learning", "lernen"], ["new", "neu"]];

function dayLabel(i: number, today: Date): string {
  if (i === 0) return "heute";
  if (i === 1) return "morgen";
  const d = new Date(today); d.setDate(d.getDate() + i);
  return WEEKDAY[d.getDay()];
}

const shortDate = (key: string) => { const [, m, d] = key.split("-"); return `${Number(d)}.${Number(m)}.`; };

/** Fortschrittsseite: Summen, Vorschau der nächsten 7 Tage, 4-Wochen-Kalender, Eröffnungen nach Lernstufe. */
const tage = (n: number) => (n === 1 ? "Tag" : "Tage");

export function ProgressView({ data, onBack, onReload }: { data: ProgressData; onBack: () => void; onReload: () => void }) {
  const leer = data.solvedDays === 0;
  const peak = Math.max(1, ...data.forecast);
  return (
    <div class="stack progress-page">
      <header class="row">
        <button class="icon-btn" aria-label="Zurück" onClick={onBack}><ChevronLeft /></button>
        <h1 class="title-lg">{sammlung.on ? "Fortschritt & Sammlung" : "Fortschritt"}</h1>
      </header>

      {leer ? <section class="panel stack progress-leer">
        <Coach mood="happy" text="Nach deiner ersten Runde siehst du hier, was schon sitzt." />
        <Button variant="primary" size="lg" block onClick={() => void startTraining()}>Training starten</Button>
      </section> : <>

      {extras.on && <Wochenrueckblick review={data.review} />}

      {extras.on && <Truhe status={data.chest} onReload={onReload} />}

      {sammlung.on && (
        <button type="button" class="sammlung-karte" onClick={() => navigate("album")}>
          <div class="sammlung-karte__text">
            <div class="sammlung-karte__titel">Sammelalbum</div>
            <div class="sammlung-karte__stand">{data.album.filled} von {data.album.total} gesammelt</div>
          </div>
          <div class="sammlung-karte__balken" role="progressbar" aria-label={`Album: ${data.album.filled} von ${data.album.total}`} aria-valuenow={data.album.filled} aria-valuemax={data.album.total}>
            <div style={{ transform: `scaleX(${data.album.total > 0 ? Math.min(1, data.album.filled / data.album.total) : 0})` }} />
          </div>
          <ChevronRight class="sammlung-karte__pfeil" aria-hidden="true" />
        </button>
      )}

      <div class="werte">
        <div class="werte__wert" role="img" aria-label={`${data.solvedDays} ${tage(data.solvedDays)} trainiert`}><span class="num werte__zahl">{data.solvedDays}</span><span class="faint">{tage(data.solvedDays)} trainiert</span></div>
        <div class="werte__wert" role="img" aria-label={`${data.streak} ${tage(data.streak)} in Folge`}><span class="num werte__zahl">{data.streak}</span><span class="faint">{tage(data.streak)} in Folge</span></div>
        <div class="werte__wert" role="img" aria-label={`${data.mastered} von ${data.total} Karten gemeistert`}><span class="num werte__zahl">{data.mastered}</span><span class="faint">Karten gemeistert</span></div>
      </div>

      <section class="panel stack stack--sm">
        <h2 class="section-title">Die nächsten 7 Tage</h2>
        <div class="forecast">
          {data.forecast.map((n, i) => (
            <div class="forecast__col" role="img" aria-label={`${dayLabel(i, data.today)}: ${n} Karten`}>
              <span class="num faint forecast__n">{n}</span>
              <div class="forecast__track"><div class={`forecast__bar${i === 0 ? " forecast__bar--today" : ""}`} style={{ transform: `scaleY(${n / peak})` }} /></div>
              <span class="faint forecast__day">{dayLabel(i, data.today)}</span>
            </div>
          ))}
        </div>
      </section>

      <section class="panel stack stack--sm">
        <h2 class="section-title">Letzte 4 Wochen</h2>
        <div class="cal">
          {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(d => <span class="faint cal__head">{d}</span>)}
          {data.grid.flat().map(c => <span class={`cal__cell cal__cell--${c.state}`} role="img" aria-label={`${shortDate(c.day)}: ${cellText(c.state)}`} />)}
        </div>
        <div class="row cal__legend faint">
          <span><i class="cal__cell cal__cell--played" /> trainiert</span>
          {extras.on && <span><i class="cal__cell cal__cell--frozen" /> Serienschutz</span>}
          <span><i class="cal__cell cal__cell--missed" /> ausgelassen</span>
        </div>
      </section>

      {data.entries.length > 0 && (
        <section class="panel stack">
          <h2 class="section-title">Deine Eröffnungen</h2>
          <details class="stage-help">
            <summary>Was bedeuten die Stufen?</summary>
            <ul class="stage-help__list">
              <li><span class="stage-bar__seg stage-bar__seg--new stage-help__dot" aria-hidden="true" /><span><strong>{STAGE_LABEL.new}:</strong> Noch nie geübt.</span></li>
              <li><span class="stage-bar__seg stage-bar__seg--learning stage-help__dot" aria-hidden="true" /><span><strong>{STAGE_LABEL.learning}:</strong> Kommt bald wieder, oft schon morgen.</span></li>
              <li><span class="stage-bar__seg stage-bar__seg--solid stage-help__dot" aria-hidden="true" /><span><strong>{STAGE_LABEL.solid}:</strong> Du merkst sie dir mindestens eine Woche.</span></li>
              <li><span class="stage-bar__seg stage-bar__seg--mastered stage-help__dot" aria-hidden="true" /><span><strong>{STAGE_LABEL.mastered}:</strong> Sitzt sicher. Kommt erst in 3 Wochen oder später wieder.</span></li>
            </ul>
            <p class="faint">Karten kommen in wachsenden Abständen wieder. Nur der erste Versuch am Tag zählt.</p>
          </details>
          {data.entries.map(e => {
            const total = Math.max(1, STAGE_ORDER.reduce((s, [k]) => s + e.stages[k], 0));
            return (
              <div class="stack stack--sm">
                <span class="row"><OpeningCharacter slug={e.slug} color={e.color} name={germanName(e.name)} size={26} /> <strong>{germanName(e.name)}</strong></span>
                <div class="stage-bar" role="img" aria-label={STAGE_ORDER.map(([k, w]) => `${e.stages[k]} ${w}`).join(", ")}>
                  {STAGE_ORDER.map(([k]) => e.stages[k] > 0 && <span class={`stage-bar__seg stage-bar__seg--${k}`} style={{ flexGrow: e.stages[k] / total }} />)}
                </div>
                <span class="faint">{STAGE_ORDER.filter(([k]) => e.stages[k] > 0).map(([k, w]) => `${e.stages[k]} ${w}`).join(", ")}</span>
              </div>
            );
          })}
        </section>
      )}
      </>}
    </div>
  );
}

/** Lädt alle Zahlen für die Fortschrittsseite. */
export async function loadProgress(now = new Date()): Promise<ProgressData> {
  const [cards, states, settings, progress, streak, blitze, skins] = await Promise.all([
    getCards(), getStates(), loadSettings(), getMeta<Progress>("progress"), currentStreak(now), loadBlitze().catch(() => null), loadSkins(),
  ]);
  const stats = await entryStats({ cards, states });
  const names = new Map(cards.filter(c => c.entry).map(c => [c.entry, { name: c.openingName, color: c.side }]));
  const ids = new Set(cards.map(c => c.id));
  const review = weekReview(now, states, cards, progress ?? { days: [] }, blitze ?? undefined);
  const pages = albumPages(cards, states, skins.owned);
  const album = albumStand(pages, await erfolgeListe().catch(() => []));
  const chest = await chestStatus(now, progress ?? { days: [] });
  return {
    streak,
    solvedDays: totalSolvedDays(progress?.days ?? []),
    mastered: [...states].filter(([id, s]) => ids.has(id) && isMastered(s)).length,
    total: ids.size,
    forecast: dueForecast([...states].filter(([id]) => ids.has(id)).map(([, s]) => s), now),
    today: now,
    grid: activityGrid(progress?.days ?? [], progress?.frozen ?? [], now),
    entries: settings.entries.filter(slug => names.has(slug) && stats[slug])
      .map(slug => ({ slug, name: names.get(slug)!.name, color: names.get(slug)!.color, stages: stats[slug].stages })),
    review,
    chest,
    album,
  };
}

export function ProgressScreen() {
  const [data, setData] = useState<ProgressData | null>(null);
  useEffect(() => { void loadProgress().then(setData); }, []);
  return (
    <main class="screen">
      {data && <ProgressView data={data} onBack={() => navigate("home")} onReload={() => void loadProgress().then(setData)} />}
    </main>
  );
}
