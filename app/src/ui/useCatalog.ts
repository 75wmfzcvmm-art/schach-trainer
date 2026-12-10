import { stageOf, type Stage } from "../core/stage";
import type { Card } from "../core/types";
import type { CardState } from "../core/state";
import { useCallback, useEffect, useState } from "preact/hooks";
import { isMastered } from "../core/progress";
import { loadSettings } from "../core/settings";
import type { PackIndex } from "../core/types";
import { getCards, getStates } from "../data/db";
import { activateEntry, deactivateEntry, fetchIndex } from "../data/packs";
import { toast } from "./components/Feedback";

export interface EntryStats { total: number; mastered: number; variations: string[]; stages: Record<Stage, number> }

export async function entryStats(given?: { cards: Card[]; states: Map<string, CardState> }): Promise<Record<string, EntryStats>> {
  const { cards, states } = given ?? { cards: await getCards(), states: await getStates() };
  const out: Record<string, EntryStats> = {};
  const freq: Record<string, Map<string, number>> = {};
  for (const c of cards) {
    if (!c.entry) continue;
    const s = (out[c.entry] ??= { total: 0, mastered: 0, variations: [], stages: { new: 0, learning: 0, solid: 0, mastered: 0 } });
    s.total++;
    s.stages[stageOf(states.get(c.id))]++;
    if (isMastered(states.get(c.id))) s.mastered++;
    const f = (freq[c.entry] ??= new Map());
    if (c.variation && c.variation !== c.openingName) f.set(c.variation, (f.get(c.variation) ?? 0) + 1);
  }
  for (const [slug, f] of Object.entries(freq)) out[slug].variations = [...f.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
  return out;
}

/** Katalog + Auswahl mit sofort sichtbarer Änderung (optimistisch, bei Fehler zurück). */
export function useCatalog() {
  const [index, setIndex] = useState<PackIndex | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<string, EntryStats>>({});

  const reload = useCallback(async () => {
    setActive((await loadSettings()).entries);
    setStats(await entryStats());
  }, []);

  const retry = useCallback(() => {
    setError(null);
    fetchIndex().then(setIndex, e => setError((e as Error).message));
  }, []);

  useEffect(() => {
    retry();
    void reload();
  }, [reload, retry]);

  const toggle = useCallback(async (slug: string) => {
    if (active.includes(slug)) {
      setActive(a => a.filter(x => x !== slug));
      await deactivateEntry(slug);
      return;
    }
    setActive(a => [...a, slug]);
    setBusy(slug);
    try {
      await activateEntry(slug);
      await reload();
    } catch (e) {
      setActive(a => a.filter(x => x !== slug));
      toast((e as Error).message);
    } finally {
      setBusy(null);
    }
  }, [active, reload]);

  return { index, error, active, busy, stats, toggle, reload, retry };
}
