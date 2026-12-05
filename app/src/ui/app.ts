import { h } from "./dom";
import { getCards, getMeta, getState, getStates, importCards, putCards, putMeta, putState, type Result } from "../db";
import { renderAnalyse } from "./analyse";
import { fetchRecentGames } from "../chesscom";
import { engine } from "../engine";
import { buildSession, family, grade } from "../scheduler";
import { loadSettings, saveSettings, type Settings } from "../settings";
import { ratingKey, START_RATING, updateRating } from "../rating";
import { renderHome } from "./home";
import { activeSummary, familyFile, renderOpenings, selectOpening, type OpeningEntry } from "./openings";
import { renderSettings } from "./settings";
import { renderData } from "./data";
import { renderTrain } from "./train";
import type { Card, CardFile } from "../types";

type View = "home" | "analyse" | "openings" | "settings" | "data";
interface LogEntry { t: number; r: Result }

const BASE = import.meta.env.BASE_URL;

export function startApp(root: HTMLElement): void {
  const main = h("main");
  const tabs: [View, string][] = [["home", "Heute"], ["analyse", "Analyse"], ["openings", "Eröffnungen"], ["settings", "Einstellungen"], ["data", "Daten"]];
  const nav = h("nav", {}, ...tabs.map(([v, label]) => h("button", { "data-view": v, onclick: () => go(v) }, label)));
  root.replaceChildren(h("header", {}, h("h1", {}, "Muster-Trainer")), main, nav);
  let openings: OpeningEntry[] | null = null;

  async function go(view: View): Promise<void> {
    nav.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.view === view));
    nav.classList.remove("hidden");
    const settings = await loadSettings();
    if (view === "home") return home(settings);
    if (view === "settings") return renderSettings(main, settings, async s => { await saveSettings(s); });
    if (view === "data") return renderData(main, () => {});
    if (view === "analyse") return renderAnalyse(main, {
      settings: loadSettings,
      saveUser: async u => saveSettings({ ...(await loadSettings()), chesscomUser: u }),
      fetchGames: (u, n, ex) => fetchRecentGames(u, n, { excludeBullet: ex }),
      getMeta, putMeta, putCards,
      openings: async () => (openings ??= await fetch(`${BASE}openings.json`).then(r => r.json())) as OpeningEntry[],
      engine,
    });
    if (!openings) {
      main.replaceChildren(h("p", { class: "muted" }, "Lade Eröffnungsliste …"));
      openings = await fetch(`${BASE}openings.json`).then(r => r.json());
    }
    renderOpenings(main, openings!, settings.openings, await getCards(), { toggle: name => toggleOpening(name) });
  }

  async function toggleOpening(name: string): Promise<{ message: string; selected: string[]; cards: Card[] }> {
    const s = await loadSettings();
    const wasOn = s.openings.includes(name);
    s.openings = selectOpening(s.openings, name);
    await saveSettings(s);
    const scope = family(name) === name ? " (alle Varianten)" : "";
    let message: string;
    if (wasOn) message = `${name} entfernt.`;
    else {
      try {
        const res = await fetch(`${BASE}motifs/${familyFile(name)}`);
        if (!res.ok) message = `${name}${scope} aktiv. Für ${family(name)} gibt es keine Motiv-Aufgaben.`;
        else {
          const r = await importCards((await res.json()) as CardFile);
          message = `${name}${scope} aktiv · ${r.added + r.updated} Motiv-Aufgaben bereit. Fallen, Schlüsselzüge und Linien: Generator auf dem Laptop.`;
        }
      } catch {
        message = `${name}${scope} aktiv. Motiv-Aufgaben konnten nicht geladen werden (offline?).`;
      }
    }
    return { message, selected: s.openings, cards: await getCards() };
  }

  async function home(settings: Settings): Promise<void> {
    const now = new Date();
    const [cards, states] = await Promise.all([getCards(), getStates()]);
    const session = buildSession(now, cards, states, settings);
    const due = session.filter(c => states.has(c.id)).length;
    const log = ((await getMeta<LogEntry[]>("log")) ?? []).filter(e => e.t > now.getTime() - 7 * 864e5);
    const hitRate = log.length ? log.filter(e => e.r === "correct").length / log.length : null;
    const ratings = (await getMeta<Record<string, number>>("ratings")) ?? {};
    renderHome(main, { due, fresh: session.length - due, hitRate, ratings, settings, side: settings.side, active: activeSummary(settings.openings, cards) }, {
      start: () => train(session, settings),
    });
  }

  function train(session: Card[], settings: Settings): void {
    nav.classList.add("hidden");
    renderTrain(main, session, settings, {
      finish: async (card, result, ms) => {
        const now = new Date();
        await putState(card.id, grade(await getState(card.id), result, ms, settings, now));
        const ratings = (await getMeta<Record<string, number>>("ratings")) ?? {};
        const key = ratingKey(family(card.openingName), card.type);
        ratings[key] = updateRating(ratings[key] ?? START_RATING, card.difficulty, result);
        await putMeta("ratings", ratings);
        const log = ((await getMeta<LogEntry[]>("log")) ?? []).filter(e => e.t > now.getTime() - 30 * 864e5);
        log.push({ t: now.getTime(), r: result });
        await putMeta("log", log);
      },
      done: () => go("home"),
    });
  }

  void go("home");
}
