import { withCovered } from "../core/levels";
import { stageOf, type Stage } from "../core/stage";
import type { Card } from "../core/types";
import type { CardState } from "../core/state";
import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { isMastered } from "../core/progress";
import { loadSettings } from "../core/settings";
import type { PackIndex } from "../core/types";
import { getCards, getStates } from "../data/db";
import { activateEntry, deactivateEntry, fetchIndex } from "../data/packs";
import { toast } from "./components/Feedback";

export interface EntryStats { total: number; mastered: number; variations: string[]; stages: Record<Stage, number> }

export async function entryStats(given?: { cards: Card[]; states: Map<string, CardState> }): Promise<Record<string, EntryStats>> {
  const { cards, states: real } = given ?? { cards: await getCards(), states: await getStates() };
  const states = withCovered(cards, real);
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
  // Eröffnungen, deren Karten gerade geladen werden
  const [pending, setPending] = useState<string[]>([]);
  const loading = useRef(new Set<string>());
  // Nacheinander laden: zwei gleichzeitige Aktivierungen würden sich beim Speichern der Auswahl überschreiben
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const [stats, setStats] = useState<Record<string, EntryStats>>({});

  const reload = useCallback(async () => {
    const saved = (await loadSettings()).entries;
    // Noch ladende Eröffnungen bleiben sichtbar ausgewählt
    setActive([...saved, ...[...loading.current].filter(x => !saved.includes(x))]);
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
    if (loading.current.has(slug)) return;
    const inOrder = (job: () => Promise<unknown>) => {
      const next = queue.current.then(job);
      queue.current = next.catch(() => undefined);
      return next;
    };
    if (active.includes(slug)) {
      setActive(a => a.filter(x => x !== slug));
      await inOrder(() => deactivateEntry(slug));
      return;
    }
    setActive(a => [...a, slug]);
    loading.current.add(slug);
    setPending([...loading.current]);
    try {
      await inOrder(() => activateEntry(slug));
      loading.current.delete(slug);
      await reload();
    } catch (e) {
      loading.current.delete(slug);
      setActive(a => a.filter(x => x !== slug));
      toast((e as Error).message);
    } finally {
      setPending([...loading.current]);
    }
  }, [active, reload]);

  return { index, error, active, pending, stats, toggle, reload, retry };
}
