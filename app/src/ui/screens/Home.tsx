import { BookOpen, Check, Download, GraduationCap, Play, Plus, ChartNoAxesColumn, Settings } from "lucide-preact";
import type { ComponentChildren } from "preact";
import { extras, sammlung } from "../features";
import { pruefeErfolge } from "../../core/erfolge";
import { pruefeLiga } from "../../core/league";
import { zeigeErfolge } from "../components/ErfolgFeier";
import { useEffect, useState } from "preact/hooks";
import { useRefreshOnReturn } from "../refreshOnReturn";
import { loadCombo, loadShields } from "../../core/combo";
import { loadBlitze } from "../../core/blitze";
import { claimQuest, loadQuests, type QuestDay } from "../../core/quests";
import { BlitzIcon, zahl } from "../components/Blitz";
import { GeschenkKarte } from "../components/Geschenk";
import { BACKUP_REMINDER_DAYS, MAX_FREEZES, estimateMinutes } from "../../core/config";
import { currentStreak, dailyProgress, freezeCount, useFreezes, type Progress } from "../../core/progress";
import { chestStatus, type ChestStatus } from "../../core/chest";
import type { Side } from "../../core/types";
import { loadSettings } from "../../core/settings";
import { getMeta, getStates } from "../../data/db";
import { refreshPacks } from "../../data/packs";
import { downloadBackup } from "../backupActions";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { EmptyState, Sheet, Skeleton, toast } from "../components/Feedback";
import { pathView, type PathView } from "../../core/path";
import { lockHint, PathStrip } from "../components/PathStrip";
import { JourneyCard } from "../components/JourneyCard";
import { hasJourney } from "../journeys";
import { journeyProgress, loadJourneyMemory, type JourneyMemo, type JourneyProgress } from "../../core/journey";
import { StationSheet } from "../components/StationSheet";
import { StorageNotice } from "../components/StorageNotice";
import { StreakFlame } from "../components/StreakFlame";
import { Tagesaufgaben } from "../components/Tagesaufgaben";
import { Truhe } from "../components/Truhe";
import { guideArt, guideJourney, guideOpen, guideRequested, guideTrained, shouldGuide, type GuideArt } from "../guide";
import { heuteDran } from "../components/heuteDran";
import { navigate, openJourney } from "../router";
import { extraToday, learnMore, moreCount, startTraining, trainingCards } from "../training";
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
  streak: number; due: number; fresh: number; backupDue: boolean; active: ActiveEntry[];
  /** noch nie geübte Karten der gewählten Eröffnungen (auch über das Tageslimit hinaus) */
  unseen: number; newPerDay: number;
  /** richtige Karten heute und das Tagesziel */
  daily?: { solved: number; goal: number };
  /** Serienschutz für die Tage-Serie auf Vorrat */
  freezes?: number;
  /** Serienschutz für die Blitz-Serie auf Vorrat */
  shields?: number;
  /** Ein Video kann heute noch einen Serienschutz für die Blitz-Serie verdienen */
  /** Karten in Folge richtig, über Sitzungen hinweg */
  combo?: number;
  lessons?: { done: number; total: number };
  /** noch nie trainiert: Zähler, Serienschutz und Tagesaufgaben kommen erst danach */
  firstDay?: boolean;
  /** Blitz-Guthaben (fehlt: keine Anzeige) */
  balance?: number;
  /** Tagesaufgaben (fehlt: keine Anzeige) */
  quests?: QuestDay;
  /** Wochen-Truhe: Trainingstage dieser Woche und Öffnungsstand (fehlt: keine Anzeige) */
  chest?: ChestStatus;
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

/** Multiplikator (Karten in Folge) als Knopf neben dem Trainingsknopf; öffnet das Serienschutz-Blatt. */
function SerieKarte({ combo, shields, onOpen }: { combo: number; shields: number; onOpen: () => void }) {
  return (
    <button type="button" data-guide="folge" class={`combo-home combo-home--karte ${combo === 0 ? "combo-home--leer" : ""}`} aria-label={`${combo} Karten in Folge richtig, ${shields} Serienschutz`} title="Karten in Folge richtig. Ein Fehler setzt sie zurück." onClick={onOpen}>
      <span class="num" aria-hidden="true">×{combo}</span>
      {shields > 0 && <span class="home__schutz-badge num" aria-hidden="true">{shields}</span>}
    </button>
  );
}

export function HomeView({ data, onStart, onBackup, onOpenings, onMore, onProgress, onBasics, onShop, onClaim, onReload }: {
  data: HomeData; onStart: () => void; onBackup: () => void; onOpenings: () => void; onMore?: () => void; onProgress?: () => void; onBasics?: () => void; onShop?: () => void; onClaim?: (index: number) => void | Promise<void>; onReload?: () => void;
}) {
  const [selectedStation, setSelectedStation] = useState<{ entry: ActiveEntry; index: number } | null>(null);
  const [schutzSheet, setSchutzSheet] = useState<"tag" | "blitz" | null>(null);
  const freezes = data.freezes ?? 0;
  const shields = data.shields ?? 0;
  const combo = data.combo ?? 0;
  const neu = !!data.firstDay;
  const total = data.due + data.fresh;
  const more = moreCount(data.newPerDay);
  const serieWort = data.streak === 1 ? "Tag in Folge" : "Tage in Folge";
  // Ohne Spielkram steht der Multiplikator neben dem Trainingsknopf (genau einmal), mit Spielkram bleibt er im Kopf
  const serie = !extras.on && (combo > 0 || shields > 0) ? <SerieKarte combo={combo} shields={shields} onOpen={() => setSchutzSheet("blitz")} /> : null;
  const goCls = serie ? "train-row__go" : undefined;
  const zeile = (knopf: ComponentChildren) => serie ? <div class="train-row">{knopf}{serie}</div> : knopf;
  const hero = data.active.length === 0 ? (
    <div class="panel panel--hero" data-guide="training">
      <EmptyState icon={<BookOpen />} title="Noch keine Eröffnung gewählt" text="Wähle, was du spielst. Die Karten kommen automatisch."
        action={zeile(<Button variant="primary" size="lg" class={goCls} onClick={onOpenings}>Eröffnung wählen</Button>)} />
    </div>
  ) : (
    <section class="panel panel--hero stack" data-guide="training">
      {total > 0 ? (
        <>
          <div>
            <h2 class="home__what">{heuteDran(data.due, data.fresh)}</h2>
            <p class="home__time">etwa {estimateMinutes(total, data.fresh)} {estimateMinutes(total, data.fresh) === 1 ? "Minute" : "Minuten"}</p>
          </div>
          {zeile(<Button variant="primary" size="lg" block={!serie} class={goCls} icon={<Play />} onClick={onStart}>Training starten</Button>)}
        </>
      ) : data.unseen > 0 ? (
        <>
          <Coach mood="happy" text="Stark! Für heute ist alles geschafft. Lust auf neue Karten?" />
          {zeile(<Button variant="primary" size="lg" block={!serie} class={goCls} icon={<Plus />} onClick={onMore}>{`Noch ${Math.min(more, data.unseen)} neue Karten lernen`}</Button>)}
        </>
      ) : (
        <>
          <Coach mood="happy" text="Alles erledigt für heute! Morgen geht’s weiter." />
          {zeile(<Button variant="secondary" block={!serie} class={goCls} icon={<Plus />} onClick={onOpenings}>Mehr Eröffnungen wählen</Button>)}
        </>
      )}
      {onProgress && !neu && (
        <Button variant="ghost" size="sm" data-guide="fortschritt" icon={<ChartNoAxesColumn />} onClick={onProgress} class="home__progress">{sammlung.on ? "Fortschritt & Sammlung" : "Fortschritt"}</Button>
      )}
      {data.daily && !neu && <DailyGoal {...data.daily} />}
    </section>
  );
  return (
    <main class="screen stack home">
      <header class="row row--between">
        <h1 class="title-xl">Heute</h1>
        {(!neu || !extras.on) && <div class="row home__badges">
          {extras.on ? (
            <button type="button" class="home__flamme" aria-label={`${data.streak} Tage Serie, ${freezes} Serienschutz`} title="Serienschutz für deine Tage-Serie: rettet deine Serie, wenn du einen Tag verpasst" onClick={() => setSchutzSheet("tag")}>
              <StreakFlame days={data.streak} badge={freezes} />
            </button>
          ) : data.streak > 0 && (
            <span class="home__flamme" data-guide="flamme" role="img" aria-label={`${data.streak} ${serieWort}`}>
              <StreakFlame days={data.streak} decorative />{/* ab 100 reicht die Zahl, sonst wird der Kopf auf schmalen Handys zu voll */}{data.streak < 100 && <>{" "}<span class="home__serie-text" aria-hidden="true">{data.streak === 1 ? "Tag" : "Tage"}</span></>}
            </span>
          )}
          {extras.on && !neu && <button type="button" class={`combo-home ${combo === 0 ? "combo-home--leer" : ""}`} aria-label={`${combo} Karten in Folge richtig, ${shields} Serienschutz`} title="Karten in Folge richtig. Ein Fehler setzt sie zurück." onClick={() => setSchutzSheet("blitz")}>
            <span class="num" aria-hidden="true">×{combo}</span>
            {shields > 0 && <span class="home__schutz-badge num" aria-hidden="true">{shields}</span>}
          </button>}
          {!neu && data.balance !== undefined && (!sammlung.on || onShop) && (
            <button type="button" class="blitz-btn blitz num" data-guide="blitze" aria-label={`${zahl(data.balance)} Blitze, ${sammlung.on ? "Shop" : "Rangliste"} öffnen`} onClick={sammlung.on ? onShop : () => navigate("ranking")}>
              <BlitzIcon />{zahl(data.balance)}
            </button>
          )}
          {!extras.on && (
            <button type="button" class="icon-btn" data-guide="einstellungen" aria-label="Einstellungen" onClick={() => navigate("settings")}><Settings /></button>
          )}
        </div>}
      </header>
      <StorageNotice />
      {extras.on && data.active.length > 0 && onShop && <GeschenkKarte onShop={onShop} nur="faellig" />}
      {hero}
      {extras.on && data.quests && !neu && <Tagesaufgaben quests={data.quests} onClaim={onClaim} />}
      {extras.on && data.chest && data.chest.ready && !data.chest.opened && <Truhe status={data.chest} onReload={onReload} />}
      {extras.on && data.active.length > 0 && onShop && <GeschenkKarte onShop={onShop} nur="angekuendigt" />}

      {data.active.length > 0 && data.lessons && data.lessons.done < data.lessons.total && (
        <section class="home-zeile" data-guide="grundlagen">
          <GraduationCap aria-hidden="true" />
          <span class="grow">Grundlagen: {data.lessons.done} von {data.lessons.total}</span>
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
          <h2 class="section-title">Dein Weg</h2>
          <div class="path-list" data-guide={data.active.some(e => e.journey) ? "reise" : "stationen"}>
            {data.active.map(e => e.journey ? <JourneyCard key={e.slug} slug={e.slug} name={e.name} progressFor={e.journey} memo={e.journeyMemo} onOpen={() => openJourney(e.slug)} /> : <PathStrip key={e.slug} entry={e} onStation={index => {
              const stations = e.path?.stations ?? [];
              if (stations[index]?.locked) toast(`Diese Station ${lockHint(stations, index)}.`);
              else setSelectedStation({ entry: e, index });
            }} />)}
          </div>
        </section>
      )}
      {selectedStation && <StationSheet entry={selectedStation.entry} station={selectedStation.entry.path!.stations[selectedStation.index]} onClose={() => setSelectedStation(null)} />}
      {extras.on && schutzSheet === "tag" && (
        <Sheet open onClose={() => setSchutzSheet(null)} title="Serienschutz für deine Tage-Serie">
          <div class="path-sheet">
            <p>Deine Serie: {data.streak} Tage</p>
            <p>Verpasst du einen Tag, rettet ein Serienschutz deine Serie automatisch. Du musst nichts tun.</p>
            <p>Du bekommst einen für jede 7 Tage am Stück, höchstens {MAX_FREEZES} auf Vorrat.</p>
            <p>Du hast gerade {freezes}.</p>
          </div>
        </Sheet>
      )}
      {schutzSheet === "blitz" && (
        <Sheet open onClose={() => setSchutzSheet(null)} title="Serienschutz für deine Blitz-Serie">
          <div class="path-sheet">
            <p>Deine Serie: ×{combo} in Folge</p>
            <p>Machst du nach mindestens 3 richtigen Karten in Folge einen Fehler, kannst du ihn einsetzen. Dann bleibt deine Serie und du sammelst weiter mehr Blitze.</p>
            <p>Den Knopf dafür siehst du im Training, sobald deine Serie reißt. Ohne Vorrat geht es einmal am Tag mit einem kurzen Video.</p>
            {shields > 0 && <p>Du hast gerade {shields} auf Vorrat.</p>}
          </div>
        </Sheet>
      )}
    </main>
  );
}

async function loadHome(): Promise<HomeData> {
  // Karten und Lernstände nur einmal lesen (bei vielen Paketen spürbar auf dem iPhone)
  // Verpasste Tage zuerst mit Serienschutz auffüllen, damit die Serie richtig angezeigt wird
  const saved = extras.on ? await useFreezes(new Date()) : 0;
  if (saved) toast(saved === 1 ? "Dein Serienschutz hat deine Serie gerettet." : `${saved} Serienschutz haben deine Serie gerettet.`);
  const [cards, states, settings, extra, streak, lastBackup, progress, daily, freezes, shields, combo, lessonsDone, tempo, quests] = await Promise.all([
    trainingCards(), getStates(), loadSettings(), extraToday(), currentStreak(), getMeta<string>("lastBackup"), getMeta<Progress>("progress"),
    dailyProgress(new Date()), extras.on ? freezeCount() : Promise.resolve(0), loadShields(), loadCombo(), loadLessonsDone(),
    loadTempo(), loadQuests(new Date()).catch(() => null),
  ]);
  const chest = await chestStatus(new Date(), progress ?? { days: [] });
  const journeys = await loadJourneyMemory();
  const blitze = await loadBlitze().catch(() => null);
  const session = buildSession(new Date(), cards, states, settings, extra, tempo);
  const stats = await entryStats({ cards, states });
  const unseen = unseenCount(cards, states, settings);
  const names = new Map(cards.filter(c => c.entry).map(c => [c.entry, { name: c.openingName, color: c.side }]));
  const due = session.filter(c => states.has(c.id)).length;
  const doneIds = new Set(lessonsDone);
  return {
    streak, daily, freezes, shields, combo, firstDay: !progress?.days.length && states.size === 0, balance: blitze?.guthaben, due, fresh: session.length - due, unseen, newPerDay: settings.newPerDay,
    quests: quests ?? undefined,
    chest,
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
  // z. B. nach Grundlagen oder neuer Eröffnung
  const feiern = () => {
    if (!sammlung.on) return;
    const neu = () => pruefeErfolge().then(zeigeErfolge);
    void neu().then(() => pruefeLiga()).then(neu).catch(() => undefined);   // Aufstieg in der Liga kommt vom Server: danach nochmal
  };
  useEffect(() => {
    // Anleitung erst, wenn „Heute“ steht (sie misst die Stellen); die Feier danach, sonst liegen beide übereinander
    loadHome().then(d => {
      setData(d);
      guideJourney.value = d.active.find(e => e.journey)?.slug;
      guideTrained.value = !d.firstDay;
      if (guideOpen.value) return;
      const oeffne = (art: GuideArt) => setTimeout(() => { guideArt.value = art; guideOpen.value = true; }, 0);   // nach dem Zeichnen von „Heute“
      if (guideRequested.value) { oeffne("alles"); return; }
      shouldGuide().catch(() => false).then(on => { if (on) oeffne("start"); else feiern(); });
    });
    refreshPacks().then(updated => {
      if (!updated.length) return;
      toast("Neue Karten geladen.");
      loadHome().then(setData);
    }, () => { /* offline: später erneut */ });
  }, []);
  useRefreshOnReturn(() => void loadHome().then(setData));
  const claim = async (index: number) => {
    const n = await claimQuest(new Date(), index).catch(() => 0);
    if (n > 0) toast(`+${n} Blitze`);
    void loadHome().then(setData);
  };
  if (!data) return <main class="screen stack"><Skeleton h={40} w="40%" /><Skeleton h={200} r={26} /><Skeleton h={90} r={18} /></main>;
  return <>
    <HomeView data={data} onStart={() => void startTraining()} onOpenings={() => navigate("openings")}
      onMore={() => void learnMore()} onProgress={() => navigate("progress")}
      onBasics={() => navigate("basics")} onShop={() => navigate("shop")}
      onClaim={claim} onReload={() => void loadHome().then(setData)}
      onBackup={() => downloadBackup().then(() => loadHome().then(setData), e => toast((e as Error).message))} />
  </>;
}
