/** Sitzungsplanung und Benotung mit FSRS (Design §7.5, §9.2). */
import { createEmptyCard, fsrs, generatorParameters, Rating, type Card as FsrsCard } from "ts-fsrs";
import type { Settings } from "./settings";
import type { CardState, Result } from "./state";
import { rowOf } from "./stage";
import type { Card } from "./types";
import { selectable, stationRanks, stationUnlock } from "./path";
import { DUE_LIMIT, newCardsPerDay, trickShare, type Tempo } from "./adapt";
import { levelCompare } from "./levels";
import { byLength } from "./sessionPlan";

export { matchesSelection } from "./path";

const f = fsrs(generatorParameters({ enable_fuzz: false }));
const sameDay = (a: Date | null | undefined, b: Date) => !!a && new Date(a).toDateString() === b.toDateString();
const group = (c: Card) => c.baseId ?? c.id;

/** Neue Karten der Eröffnungen abwechselnd, damit eine neu gewählte Eröffnung sofort drankommt. */
function interleave(list: Card[]): Card[] {
  const groups = new Map<string, Card[]>();
  for (const c of list) groups.set(c.entry, [...(groups.get(c.entry) ?? []), c]);
  const lists = [...groups.values()];
  const out: Card[] = [];
  for (let i = 0; out.length < list.length; i++) for (const g of lists) if (i < g.length) out.push(g[i]);
  return out;
}

/** Wie viele gewählte Karten noch nie geübt wurden (auch über das Tageslimit hinaus); bei Stufen nur, was schon offen ist. */
export function unseenCount(cards: Card[], states: Map<string, CardState>, s: Settings): number {
  const { fresh } = selectable(cards, states, s);
  if (!fresh.some(c => c.level)) return fresh.length;
  const { canIntroduce } = stationUnlock(cards, states, fresh, s, stationRanks(cards, s));
  return fresh.filter(c => !c.level || canIntroduce(c)).length;
}

/** Fällige zuerst (nach Fälligkeit), dann neue bis newPerDay (+ extraNew); ähnliche Stellungen erst nach ihrer Grundkarte, eine je Muster und Tag. */
export function buildSession(now: Date, cards: Card[], states: Map<string, CardState>, s: Settings, extraNew = 0, tempo: Tempo = "medium", introducedBeforeExtra = newCardsPerDay(s.newPerDay, tempo)): Card[] {
  const { pool, fresh } = selectable(cards, states, s);
  const due = pool
    .filter(c => states.has(c.id) && new Date(states.get(c.id)!.due) <= now)
    .sort((a, b) => new Date(states.get(a.id)!.due).getTime() - new Date(states.get(b.id)!.due).getTime());

  const introducedToday = [...states.values()].filter(st => sameDay(st.introduced, now)).length;
  const base = newCardsPerDay(s.newPerDay, tempo);
  const load = pool.filter(c => {
    const state = states.get(c.id);
    return !!state && (new Date(state.due) <= now || (sameDay(state.last_review, now) && !sameDay(state.introduced, now)));
  }).length;
  const busyDay = load >= DUE_LIMIT[tempo];
  const budget = busyDay
    ? Math.max(0, extraNew - Math.max(0, introducedToday - introducedBeforeExtra))
    : Math.max(0, base + extraNew - introducedToday);
  const busy = new Set<string>();
  for (const c of pool) if (c.baseId && sameDay(states.get(c.id)?.last_review, now)) busy.add(group(c));
  for (const c of due) if (c.baseId) busy.add(group(c));

  // Je Eröffnung die aktuelle Station des Wegs zuerst, innerhalb einer Station die kürzesten Karten
  const ranks = stationRanks(cards, s);
  const rank = (c: Card) => ranks.get(c.id) ?? Number.MAX_SAFE_INTEGER;
  const { canIntroduce } = stationUnlock(cards, states, fresh, s, ranks);
  const compare = levelCompare(cards);
  const ordered = [...fresh].filter(canIntroduce).sort((a, b) => {
    if (a.type === "motif" && b.type === "motif" && a.rating !== undefined && b.rating !== undefined)
      return Math.abs(a.rating - (s.strength + 50)) - Math.abs(b.rating - (s.strength + 50));
    return rank(a) - rank(b) || compare(a, b);
  });
  const bases = interleave(ordered.filter(c => !c.baseId));
  const works = interleave(ordered.filter(c => c.baseId && c.works));
  const fails = interleave(ordered.filter(c => c.baseId && !c.works));
  const take = (list: Card[]): Card | undefined => {
    while (list.length) {
      const c = list.shift()!;
      if (c.baseId && busy.has(group(c))) continue;
      if (c.baseId) busy.add(group(c));
      return c;
    }
    return undefined;
  };
  const picked: Card[] = [];
  let nFail = 0;
  while (picked.length < budget) {
    let c = take(bases);
    if (!c) {
      const wantFail = nFail < Math.round(trickShare(s.failRatio, tempo) * (picked.length + 1));
      c = wantFail ? take(fails) ?? take(works) : take(works) ?? take(fails);
      if (c && !c.works) nFail++;
    }
    if (!c) break;
    picked.push(c);
  }
  // Ganz neuer Nutzer: die erste Runde enthält eine kurze Falle (die letzte neue Karte weicht ihr).
  if (states.size === 0 && picked.length && !picked.some(c => c.type === "trap_punish")) {
    // Nur aus freigegebenen Karten (ordered), nicht aus fresh: gesperrte Stationen bleiben zu.
    const trap = [...ordered].filter(c => c.type === "trap_punish" && c.works && c.solution.length <= 5).sort(byLength)[0];
    if (trap) picked[picked.length - 1] = trap;
  }
  return [...due, ...picked];
}

const RATING = { wrong: Rating.Again, playable: Rating.Hard, correct: Rating.Good } as const;

export function grade(state: CardState | undefined, result: Result, elapsedMs: number, s: Settings, now: Date, assisted = false): CardState {
  let r: Rating = RATING[result];
  if (result === "correct" && assisted) r = Rating.Hard;
  if (result === "correct" && s.timeMode && elapsedMs > s.timeLimitSec * 1000) r = Rating.Hard;
  const prev: FsrsCard = state ?? createEmptyCard(now);
  const next = f.next(prev, now, r as Rating.Again | Rating.Hard | Rating.Good).card;
  return { ...next, lastResult: result, introduced: state?.introduced ?? now, inRow: result === "correct" ? rowOf(state) + 1 : 0 };
}

/**
 * Reihenfolge innerhalb einer Sitzung: Sitzt eine Karte beim ersten Versuch fehlerfrei, ist sie fertig.
 * Nach einem Fehler kommt sie nach einer Runde wieder, bis sie REPEATS_AFTER_MISTAKE-mal hintereinander
 * fehlerfrei gelöst ist; jeder weitere Fehler setzt den Zähler zurück. Entfernte Karten werden übersprungen.
 */
export const REPEATS_AFTER_MISTAKE = 2;

export interface SessionQueueOptions {
  /** Kommt ganz zum Schluss, auch nach allen Wiederholungen. */
  closing?: Card;
  /** Ohne Schlusskarte: eine heute fehlerfrei gelöste Karte zum Abschluss noch einmal, ohne Wertung. */
  encore?: boolean;
  /** Leichte Karte, die nach einem Fehler vor der Wiederholung kommt. */
  comfort?: (rest: Card[]) => Card | undefined;
  /** Diese Karte wird erst vorgespielt und nachgespielt, danach ohne Hilfe abgefragt. */
  intro?: (c: Card) => boolean;
}

/** So viele andere Karten kommen zwischen dem Nachspielen und der Abfrage ohne Hilfe. */
export const INTRO_GAP = 2;

type Role = "normal" | "comfort" | "encore";

export class SessionQueue {
  private queue: Card[];
  private streak = new Map<string, number>();
  private missed = new Set<string>();
  private current: Card | null = null;
  private role: Role = "normal";
  private done = 0;
  private closing?: Card;
  private encorePending: boolean;
  private encoreCard?: Card;
  private comfortCard?: Card;
  private lastPlayed?: Card;
  private readonly comfort?: SessionQueueOptions["comfort"];
  private readonly intro?: SessionQueueOptions["intro"];
  private introduced = new Set<string>();

  constructor(cards: Card[], opts: SessionQueueOptions = {}) {
    this.queue = [...cards];
    this.closing = opts.closing;
    this.encorePending = !!opts.encore && !opts.closing;
    this.comfort = opts.comfort;
    this.intro = opts.intro;
  }

  next(exists: (id: string) => boolean): Card | undefined {
    while (this.queue.length) {
      const c = this.queue.shift()!;
      const role = c === this.comfortCard ? "comfort" : "normal";
      this.comfortCard = undefined;
      if (exists(c.id)) return this.give(c, role);
    }
    const closing = this.closing;
    this.closing = undefined;
    if (closing && exists(closing.id)) return this.give(closing, "normal");
    const encore = this.encorePending ? this.encoreCard : undefined;
    this.encorePending = false;
    if (encore && encore !== this.lastPlayed && exists(encore.id)) return this.give(encore, "encore");
    this.current = null;
    this.role = "normal";
    return undefined;
  }

  private give(c: Card, role: Role): Card {
    this.current = c;
    this.role = role;
    return c;
  }

  /** Ergebnis eines Versuchs: fehlerfrei zählt hoch, ein Fehler setzt zurück; nicht fertig → ans Ende. */
  record(c: Card, clean: boolean): void {
    const role = this.role;
    this.done++;
    this.current = null;
    this.role = "normal";
    if (role === "encore") return;
    this.lastPlayed = c;
    if (!clean) this.missed.add(c.id);
    else if (!this.missed.has(c.id)) this.encoreCard ??= c;
    const n = clean ? this.streakOf(c.id) + 1 : 0;
    this.streak.set(c.id, n);
    if (n >= this.needed(c.id)) return;
    // Nach einer missglückten Trostkarte keine weitere: sonst wandern die sicheren Karten alle nach vorn.
    const easy = !clean && role !== "comfort" ? this.comfort?.(this.queue.filter(q => !this.missed.has(q.id))) : undefined;
    this.comfortCard = easy;
    this.queue = easy ? [easy, c, ...this.queue.filter(q => q.id !== easy.id)] : [...this.queue, c];
  }

  /** Karte muss erst noch vorgespielt werden. */
  needsIntro(c: Card): boolean { return !!this.intro?.(c) && !this.introduced.has(c.id); }

  /** „Kenn ich schon“: ohne Vorspielen gleich abfragen. */
  skipIntro(c: Card): void { this.introduced.add(c.id); }

  /** Vorgespielt und nachgespielt: zählt nicht als Versuch, kommt nach INTRO_GAP anderen Karten ohne Hilfe wieder. */
  recordIntro(c: Card): void {
    this.done++;
    this.current = null;
    this.role = "normal";
    this.lastPlayed = c;
    this.introduced.add(c.id);
    this.queue = [...this.queue.slice(0, INTRO_GAP), c, ...this.queue.slice(INTRO_GAP)];
  }

  /** Wie oft diese Karte schon hintereinander richtig war. */
  streakOf(id: string): number { return this.streak.get(id) ?? 0; }

  /** Wie viele fehlerfreie Lösungen in Folge die Karte braucht: 1, nach einem Fehler REPEATS_AFTER_MISTAKE. */
  needed(id: string): number { return this.missed.has(id) ? REPEATS_AFTER_MISTAKE : 1; }

  /** Versuche erledigt / insgesamt nötig (für die Fortschrittsleiste). */
  get progress(): { done: number; total: number } {
    const need = (c: Card) => this.needed(c.id) - this.streakOf(c.id) + (this.needsIntro(c) ? 1 : 0);
    const open = [...this.queue, ...(this.current && this.role !== "encore" ? [this.current] : []), ...(this.closing ? [this.closing] : [])];
    const encore = this.encorePending || this.role === "encore" ? 1 : 0;
    return { done: this.done, total: this.done + encore + open.reduce((a, c) => a + need(c), 0) };
  }

  /** Aktuelle Karte ist die Zugabe am Schluss (ohne Wertung). */
  get isEncore(): boolean { return this.role === "encore"; }
  /** Aktuelle Karte wurde nach einem Fehler als leichte Karte vorgezogen. */
  get isComfort(): boolean { return this.role === "comfort"; }
}
