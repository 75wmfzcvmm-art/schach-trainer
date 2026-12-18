import { BookOpen, Check, Download, Play, Shield, Sparkles, ChartNoAxesColumn } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { useRefreshOnReturn } from "../refreshOnReturn";
import { loadCombo } from "../../core/combo";
import { loadBlitze } from "../../core/blitze";
import { BlitzIcon, zahl } from "../components/Blitz";
import { GeschenkKarte } from "../components/Geschenk";
import { BACKUP_REMINDER_DAYS, estimateMinutes } from "../../core/config";
import { currentStreak, dailyProgress, freezeCount, useFreezes } from "../../core/progress";
import type { Side } from "../../core/types";
import { loadSettings } from "../../core/settings";
import { getCards, getMeta, getStates } from "../../data/db";
import { refreshPacks } from "../../data/packs";
import { downloadBackup } from "../backupActions";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { EmptyState, Skeleton, toast } from "../components/Feedback";
import { pathView, type PathView } from "../../core/path";
import { PathStrip } from "../components/PathStrip";
import { JourneyCard } from "../components/JourneyCard";
import { hasJourney } from "../journeys";
import { journeyProgress, loadJourneyMemory, type JourneyMemo, type JourneyProgress } from "../../core/journey";
import { StationSheet } from "../components/StationSheet";
import { StorageNotice } from "../components/StorageNotice";
import { StreakFlame } from "../components/StreakFlame";
import { navigate, openJourney } from "../router";
import { extraToday, learnMore, moreCount, startTraining } from "../training";
import { buildSession, unseenCount } from "../../core/scheduler";
import { loadTempo } from "../../core/tempo";
import { entryStats } from "../useCatalog";
import { LESSONS, loadLessonsDone } from "../../core/lessons";

export interface ActiveEntry {
  slug: string; name: string; color: Side; mastered: number; total: number; path?: PathView;
  /** Fortschritt der Reise (nur Eröffnungen mit Reise); Anzahl Orte kommt aus der Reise selbst. */
  journey?: (places: number) => JourneyProgress; journeyMemo?: JourneyMemo;
}
export interface HomeData {
  streak: number; due: number; fresh: number; backupDue: boolean; hour: number; active: ActiveEntry[];
  /** noch nie geübte Karten der gewählten Eröffnungen (auch über das Tageslimit hinaus) */
  unseen: number; newPerDay: number;
  /** richtige Karten heute und das Tagesziel */
  daily?: { solved: number; goal: number };
  /** Serienschutz auf Vorrat */
  freezes?: number;
  /** Karten in Folge richtig, über Sitzungen hinweg */
  combo?: number;
  lessons?: { done: number; total: number };
  /** Blitz-Guthaben (fehlt: keine Anzeige) */
  balance?: number;
}

/** Eine schmale Zeile: Beschriftung · Balken · „7/10“. */
function DailyGoal({ solved, goal }: { solved: number; goal: number }) {
  const done = solved >= goal;
  return (
    <div class={`daily ${done ? "daily--done" : ""}`}>
      <span class="daily__label">{done ? <><Check aria-hidden="true" /> Tagesziel geschafft</> : "Tagesziel"}</span>
      <div class="daily__bar" role="progressbar" aria-label={`Tagesziel: ${solved} von ${goal}`} aria-valuenow={solved} aria-valuemax={goal}>
        <div style={{ transform: `scaleX(${Math.min(1, solved / goal)})` }} />
      </div>
      <span class="daily__count num">{Math.min(solved, goal)}/{goal}</span>
    </div>
  );
}

const DAY = 86_400_000;

/** Erinnerung, wenn seit 7 Tagen keine Sicherung – erst ab 7 Tagen Training. */
export function backupDue(lastBackup: string | undefined, firstDay: string | undefined, now: Date): boolean {
  if (!firstDay) return false;
  const since = lastBackup ? new Date(lastBackup).getTime() : new Date(firstDay).getTime();
  return now.getTime() - since >= BACKUP_REMINDER_DAYS * DAY;
}

/** Geschätzte Zeit je Karte: die meisten sitzen beim ersten Versuch, manche brauchen Wiederholungen. */
export const greeting = (h: number) => (h >= 4 && h < 11 ? "Guten Morgen" : h >= 11 && h < 18 ? "Hallo" : "Guten Abend");

export function HomeView({ data, onStart, onBackup, onOpenings, onMore, onProgress, onBasics, onShop }: {
  data: HomeData; onStart: () => void; onBackup: () => void; onOpenings: () => void; onMore?: () => void; onProgress?: () => void; onBasics?: () => void; onShop?: () => void;
}) {
  const [selectedStation, setSelectedStation] = useState<{ entry: ActiveEntry; index: number } | null>(null);
  const total = data.due + data.fresh;
  const more = moreCount(data.newPerDay);
  return (
    <main class="screen stack home">
      <header class="row row--between">
        <div>
          <span class="eyebrow">{greeting(data.hour)}</span>
          <h1 class="title-xl">Heute</h1>
        </div>
        <div class="row home__badges">
          {(data.freezes ?? 0) > 0 && (
            <span class="freeze" role="img" aria-label={`${data.freezes} Serienschutz`} title="Serienschutz: rettet deine Serie, wenn du einen Tag verpasst">
              <Shield aria-hidden="true" />{data.freezes}
            </span>
          )}
          {(data.combo ?? 0) > 0 && (
            <span class="combo-home num" role="img" aria-label={`${data.combo} Karten in Folge richtig`} title="Karten in Folge richtig – ein Fehler setzt sie zurück">
              ×{data.combo}
            </span>
          )}
          <StreakFlame days={data.streak} />
          {data.balance !== undefined && onShop && (
            <button type="button" class="blitz-btn blitz num" aria-label={`${zahl(data.balance)} Blitze, Shop öffnen`} onClick={onShop}>
              <BlitzIcon />{zahl(data.balance)}
            </button>
          )}
        </div>
      </header>
      {data.active.length > 0 && data.daily && <DailyGoal {...data.daily} />}
      {data.active.length > 0 && onProgress && (
        <Button variant="ghost" size="sm" icon={<ChartNoAxesColumn />} onClick={onProgress} class="home__progress">Fortschritt ansehen</Button>
      )}
      <StorageNotice />
      {data.active.length > 0 && onShop && <GeschenkKarte onShop={onShop} nur="faellig" />}

      {data.active.length === 0 ? (
        <div class="panel panel--hero">
          <EmptyState icon={<BookOpen />} title="Noch keine Eröffnung gewählt" text="Wähle, was du spielst – die Karten kommen automatisch."
            action={<Button variant="primary" size="lg" onClick={onOpenings}>Eröffnung wählen</Button>} />
        </div>
      ) : total > 0 ? (
        <section class="panel panel--hero stack">
          <div class="home__time" role="img" aria-label={`etwa ${estimateMinutes(total)} Minuten`}>
            <span class="home__num num">{estimateMinutes(total)}</span><span class="muted">Min.</span>
          </div>
          <p class="muted home__hint">{`${data.due} ${data.due === 1 ? "Wiederholung" : "Wiederholungen"} · ${data.fresh} neu`}</p>
          <Button variant="primary" size="lg" block icon={<Play />} onClick={onStart}>Training starten</Button>
        </section>
      ) : data.unseen > 0 ? (
        <section class="panel panel--hero stack">
          <Coach mood="happy" text="Stark! Für heute ist alles geschafft. Lust auf neue Karten?" />
          <Button variant="primary" size="lg" block icon={<Sparkles />} onClick={onMore}>{`Noch ${Math.min(more, data.unseen)} neue Karten lernen`}</Button>
        </section>
      ) : (
        <section class="panel panel--hero stack">
          <Coach mood="happy" text="Alles erledigt für heute! Morgen geht’s weiter." />
          <Button variant="secondary" block icon={<Sparkles />} onClick={onOpenings}>Mehr Eröffnungen wählen</Button>
        </section>
      )}

      {data.active.length > 0 && onShop && <GeschenkKarte onShop={onShop} nur="angekuendigt" />}

      {data.active.length > 0 && data.lessons && data.lessons.done < data.lessons.total && (
        <section class="panel row row--between">
          <span>Grundlagen · {data.lessons.done} von {data.lessons.total}</span>
          <Button variant="secondary" size="sm" onClick={onBasics}>Weiter lernen</Button>
        </section>
      )}

      {data.backupDue && (
        <div class="backup-note">
          <Download aria-hidden="true" />
          <span class="grow">Sichere deinen Fortschritt, damit nichts verloren geht.</span>
          <button type="button" class="backup-note__btn" onClick={onBackup}>Sichern</button>
        </div>
      )}

      {data.active.length > 0 && (
        <section class="stack stack--sm">
          <h2 class="eyebrow">Dein Weg</h2>
          <div class="path-list">
            {data.active.map(e => e.journey ? <JourneyCard key={e.slug} slug={e.slug} name={e.name} progressFor={e.journey} memo={e.journeyMemo} onOpen={() => openJourney(e.slug)} /> : <PathStrip key={e.slug} entry={e} onStation={index => {
              const station = e.path?.stations[index];
              if (station?.locked) toast(`Wird frei ab Spielstärke ${station.unlockAt}. Deine Stärke steigt, wenn du Puzzles löst – oder stell sie in den Einstellungen höher.`);
              else setSelectedStation({ entry: e, index });
            }} />)}
          </div>
        </section>
      )}
      {selectedStation && <StationSheet entry={selectedStation.entry} station={selectedStation.entry.path!.stations[selectedStation.index]} onClose={() => setSelectedStation(null)} />}
    </main>
  );
}

async function loadHome(): Promise<HomeData> {
  // Karten und Lernstände nur einmal lesen (bei vielen Paketen spürbar auf dem iPhone)
  // Verpasste Tage zuerst mit Serienschutz auffüllen, damit die Serie richtig angezeigt wird
  const saved = await useFreezes(new Date());
  if (saved) toast(saved === 1 ? "Dein Serienschutz hat deine Serie gerettet." : `${saved} Serienschutz haben deine Serie gerettet.`);
  const [cards, states, settings, extra, streak, lastBackup, progress, daily, freezes, combo, lessonsDone, tempo] = await Promise.all([
    getCards(), getStates(), loadSettings(), extraToday(), currentStreak(), getMeta<string>("lastBackup"), getMeta<{ days: string[] }>("progress"),
    dailyProgress(new Date()), freezeCount(), loadCombo(), loadLessonsDone(),
    loadTempo(),
  ]);
  const journeys = await loadJourneyMemory();
  const blitze = await loadBlitze().catch(() => null);
  const session = buildSession(new Date(), cards, states, settings, extra, tempo);
  const stats = await entryStats({ cards, states });
  const unseen = unseenCount(cards, states, settings);
  const names = new Map(cards.filter(c => c.entry).map(c => [c.entry, { name: c.openingName, color: c.side }]));
  const due = session.filter(c => states.has(c.id)).length;
  const doneIds = new Set(lessonsDone);
  return {
    streak, daily, freezes, combo, balance: blitze?.guthaben, due, fresh: session.length - due, hour: new Date().getHours(), unseen, newPerDay: settings.newPerDay,
    backupDue: backupDue(lastBackup, progress?.days[0], new Date()),
    lessons: { done: LESSONS.filter(lesson => doneIds.has(lesson.id)).length, total: LESSONS.length },
    active: settings.entries.map(slug => ({
      slug, name: names.get(slug)?.name ?? slug, color: names.get(slug)?.color ?? "white",
      mastered: stats[slug]?.mastered ?? 0, total: stats[slug]?.total ?? 0,
      path: pathView(cards, states, settings, slug),
      ...(hasJourney(slug) ? {
        journey: (places: number) => journeyProgress(cards, states, settings, slug, places, journeys[slug]?.reached ?? 0),
        journeyMemo: journeys[slug],
      } : {}),
    })),
  };
}

export function HomeScreen() {
  const [data, setData] = useState<HomeData | null>(null);
  useEffect(() => {
    loadHome().then(setData);
    refreshPacks().then(updated => {
      if (!updated.length) return;
      toast("Neue Karten geladen.");
      loadHome().then(setData);
    }, () => { /* offline: später erneut */ });
  }, []);
  useRefreshOnReturn(() => void loadHome().then(setData));
  if (!data) return <main class="screen stack"><Skeleton h={40} w="40%" /><Skeleton h={200} r={26} /><Skeleton h={90} r={18} /></main>;
  return <HomeView data={data} onStart={() => void startTraining()} onOpenings={() => navigate("openings")}
    onMore={() => void learnMore()} onProgress={() => navigate("progress")}
    onBasics={() => navigate("basics")} onShop={() => navigate("shop")}
    onBackup={() => downloadBackup().then(() => loadHome().then(setData), e => toast((e as Error).message))} />;
}
