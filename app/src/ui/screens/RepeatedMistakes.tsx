import { ChevronLeft, Search, Square } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { GameSummary } from "../../core/chesscom";
import { findRepeatedMistakes, summaryText } from "../../core/mistakes";
import type { Card } from "../../core/types";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { toast } from "../components/Feedback";
import { realDeps } from "./Analyse";

function describe(c: Card): string {
  const occ = c.mistake?.occurrences ?? [];
  const bySan = new Map<string, number>();
  for (const o of occ) bySan.set(o.san, (bySan.get(o.san) ?? 0) + 1);
  const moves = [...bySan.entries()].map(([san, n]) => `${n}× ${san}`).join(", ");
  return `Du hast hier ${moves} gespielt (${occ.length} Partien).`;
}

/** Wiederholte Fehler suchen: abbrechbar, jede Karte wird sofort gespeichert. */
export function RepeatedMistakes({ games, onBack }: { games: GameSummary[]; onBack: () => void }) {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [summary, setSummary] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => { ctrl.current?.abort(); realDeps.cancel(); }, []);

  async function start() {
    ctrl.current = new AbortController();
    setRunning(true); setCards([]); setSummary(null);
    try {
      const data = await realDeps.book();
      const r = await findRepeatedMistakes(games, realDeps.analyse, data, {
        signal: ctrl.current.signal,
        onProgress: (done, total) => setProgress({ done, total }),
        onCard: async c => { await realDeps.saveCard(c); setCards(cs => [...cs, c]); },
      });
      setSummary(summaryText(r.found, r.games));
    } catch (e) {
      if (!ctrl.current?.signal.aborted) toast((e as Error).message);
    } finally {
      setRunning(false);
    }
  }

  function stop() {
    ctrl.current?.abort();
    realDeps.cancel();
    setRunning(false);
    setSummary(`Abgebrochen – ${cards.length} Karte${cards.length === 1 ? "" : "n"} gespeichert.`);
  }

  return (
    <div class="stack">
      <Button variant="ghost" size="sm" icon={<ChevronLeft />} onClick={onBack}>Partien</Button>
      <h1 class="title-lg">Wiederholte Fehler</h1>
      <Coach mood="neutral" text={`Ich suche Stellungen, die in mindestens zwei deiner ${games.length} Partien vorkamen und in denen du schlecht gezogen hast.`} />
      {!running && !summary && <Button variant="primary" size="lg" block icon={<Search />} onClick={() => void start()}>Suche starten</Button>}
      {running && (
        <div class="panel stack">
          <strong>Prüfe Stellung {Math.min((progress?.done ?? 0) + 1, progress?.total ?? 1)} von {progress?.total ?? "…"}</strong>
          <div class="session-bar"><div class="session-bar__fill" style={{ width: `${progress?.total ? (progress.done / progress.total) * 100 : 0}%` }} /></div>
          <Button block icon={<Square />} onClick={stop}>Abbrechen</Button>
        </div>
      )}
      {summary && <p class="chip chip--mint">{summary}</p>}
      {cards.length > 0 && (
        <div class="panel stack--sm stack">
          {cards.map(c => (
            <div class="found-card"><strong>{c.variation}</strong><span class="faint">{describe(c)}</span></div>
          ))}
          <p class="faint">Die Karten sind gespeichert und kommen unter „Meine Fehler“ ins Training.</p>
        </div>
      )}
    </div>
  );
}
