import type { Stage } from "../../core/stage";
import { Check, CloudDownload, Info, Search, GraduationCap } from "lucide-preact";
import { useEffect, useMemo, useState } from "preact/hooks";
import { SIDE_LABEL, TYPE_LABEL } from "../../core/labels";
import { loadSettings, saveSettings } from "../../core/settings";
import type { CardType, PackIndexEntry, Side } from "../../core/types";
import { Button } from "../components/Button";
import { Switch } from "../components/Controls";
import { EmptyState, Sheet, Skeleton } from "../components/Feedback";
import { MiniBoard } from "../components/MiniBoard";
import { OpeningGuide } from "../components/OpeningGuide";
import { OpeningCharacter } from "../components/OpeningCharacter";
import { ProgressRing } from "../components/ProgressRing";
import { VariationExplorer } from "../components/VariationViewer";
import { loadNotes, type Notes } from "../../data/notes";
import type { Evaluation } from "../../core/evaluate";
import { evaluatePosition } from "../training";
import { germanName, germanVariant } from "../../core/names";
import { useCatalog, type EntryStats } from "../useCatalog";
import { LESSONS, loadLessonsDone } from "../../core/lessons";
import { navigate } from "../router";

/** „12 sitzen, 30 lernen, 50 neu“ – nur Stufen mit Karten. */
export function stageSummary(st: Record<Stage, number>): string {
  const parts: [number, string][] = [[st.solid, "sitzen"], [st.learning, "lernen"], [st.new, "neu"]];
  return parts.filter(([n]) => n > 0).map(([n, w]) => `${n} ${w}`).join(", ");
}

export function KingGlyph({ side }: { side: Side }) {
  return <span class={`king-glyph king-glyph--${side}`} aria-hidden="true"><piece class={`king ${side}`} /></span>;
}

function Tile({ e, active, busy, stats, pressed, onTap }: { e: PackIndexEntry; active: boolean; busy: boolean; stats?: EntryStats; pressed?: boolean; onTap: () => void }) {
  const available = !!e.hash;
  const total = Object.values(e.counts).reduce((a, b) => a + (b ?? 0), 0);
  const meta = busy ? "lädt …" : !available ? "bald verfügbar" : active ? "aktiv" : `${total} Karten`;
  return (
    // Name kommt aus dem sichtbaren Text plus unsichtbarem Zusatz, damit Sprachsteuerung „Italienische Partie“ findet (WCAG 2.5.3).
    <button class={`tile ${active ? "tile--active" : ""}`} onClick={onTap} disabled={!available} aria-pressed={pressed}>
      <div class="tile__board">
        <div class="tile__mini" aria-hidden="true"><MiniBoard moves={e.moves} orientation={e.color} label={`Stellung ${germanName(e.name)}`} /></div>
      </div>
      {active && (
        <div class="tile__ring">
          <ProgressRing value={stats?.total ? stats.mastered / stats.total : 0} size={34} stroke={4} label={`${stats?.mastered ?? 0} von ${stats?.total ?? 0} gemeistert`} />
          <Check class="tile__check" />
        </div>
      )}
      <div class="tile__body">
        <span class="tile__kopf">
          <OpeningCharacter slug={e.slug} color={e.color} name={germanName(e.name)} size={28} />
          <span class="tile__name">{germanName(e.name)}<span class="sr-only">, {SIDE_LABEL[e.color]}{active && stats ? `, ${stats.mastered} von ${stats.total} gemeistert` : ""},</span></span>
        </span>
        <span class="tile__meta">
          {active && !busy ? <span class="chip chip--mint">{meta}</span> : meta}
        </span>
      </div>
    </button>
  );
}

function Details({ e, active, busy, stats, onToggle, onClose }: { e: PackIndexEntry; active: boolean; busy: boolean; stats?: EntryStats; onToggle: () => void; onClose: () => void }) {
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [picking, setPicking] = useState(false);
  const [notes, setNotes] = useState<Notes | null>(null);
  const [evaluate, setEvaluate] = useState<((fen: string) => Promise<Evaluation>) | undefined>(undefined);
  useEffect(() => {
    if (!e.notes) return;
    let live = true;
    void loadNotes(e.slug, e.notes).then(n => { if (live) setNotes(n); });
    void loadSettings().then(s => { if (live && s.evalBar) setEvaluate(() => evaluatePosition); });
    return () => { live = false; };
  }, [e.slug, e.notes]);
  useEffect(() => {
    if (!active) return;
    void loadSettings().then(s => {
      const list = s.variations[e.slug] ?? [];
      setChosen(list);
      setPicking(list.length > 0);
    });
  }, [active, e.slug]);
  const saveVariations = async (list: string[]) => {
    const s = await loadSettings();
    await saveSettings({ ...s, variations: { ...s.variations, [e.slug]: list } });
    setChosen(list);
  };
  const setVariation = (v: string, on: boolean) => {
    const list = new Set(chosen ?? []);
    if (on) list.add(v); else list.delete(v);
    void saveVariations([...list]);
  };
  const setAll = (all: boolean) => {
    setPicking(!all);
    if (all) void saveVariations([]);
  };
  const short = (v: string) => germanVariant(v.replace(`${e.name}: `, "").replace(`${e.name.split(":")[0]}: `, ""));
  return (
    <Sheet open onClose={onClose} title={germanName(e.name)}>
      <div class="stack">
        {active && <span class="chip chip--mint status-chip"><Check aria-hidden="true" />Wird trainiert</span>}
        <div class="row">
          <MiniBoard moves={e.moves} orientation={e.color} label={`Stellung ${germanName(e.name)}`} size={132} />
          <div class="stack stack--sm grow">
            <span class="row"><OpeningCharacter slug={e.slug} color={e.color} name={germanName(e.name)} size={44} /> mit {SIDE_LABEL[e.color]}</span>
            {(Object.entries(e.counts) as [CardType, number][]).map(([t, n]) => (
              <span class="row row--between faint"><span>{TYPE_LABEL[t]}</span><span class="num">{n}</span></span>
            ))}
            {active && stats && <span class="faint">{stats.mastered} von {stats.total} gemeistert</span>}
            {active && stats && <span class="faint stage-line">{stageSummary(stats.stages)}</span>}
          </div>
        </div>
        <OpeningGuide slug={e.slug} color={e.color} name={germanName(e.name)} />
        {notes && notes.variations.length > 0 && (
          <section class="stack stack--sm">
            <h2 class="section-title">Varianten ansehen</h2>
            <VariationExplorer notes={notes} color={e.color} name={e.name} evaluate={evaluate} />
          </section>
        )}
        {active && chosen !== null && stats && stats.variations.length > 1 && (
          <div class="stack stack--sm">
            <Switch label="Alle Varianten" hint={picking ? "Nur die angehakten werden trainiert" : "Aus: nur bestimmte Varianten üben"} checked={!picking} onChange={setAll} />
            {picking && (
              <>
                {!chosen?.length && <span class="faint">Hake an, was du üben willst. Solange nichts angehakt ist, kommen alle.</span>}
                <div class="variation-list">
                  {stats.variations.slice(0, 24).map(v => (
                    <label class="variation">
                      <input type="checkbox" checked={!!chosen?.includes(v)} onChange={ev => setVariation(v, (ev.target as HTMLInputElement).checked)} />
                      <span>{short(v)}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        {active ? (
          <div class="stack stack--sm">
            <Button variant="primary" size="lg" block disabled={busy} icon={busy ? undefined : <Check />} onClick={onClose}>
              {busy ? "Lädt …" : "Fertig"}
            </Button>
            <Button variant="ghost" block disabled={busy} onClick={onToggle}>Nicht mehr trainieren</Button>
          </div>
        ) : (
          <Button variant="primary" size="lg" block disabled={busy} onClick={onToggle} icon={<CloudDownload />}>
            {busy ? "Lädt …" : "Trainieren"}
          </Button>
        )}
      </div>
    </Sheet>
  );
}

/** `quickSelect` (Einstieg): ein Tipp wählt aus oder ab; die Einzelheiten liegen hinter dem Info-Knopf. */
export function OpeningsGrid({ catalog, query, quickSelect }: { catalog: ReturnType<typeof useCatalog>; query: string; quickSelect?: boolean }) {
  const { index, error, active, pending, stats, toggle, retry } = catalog;
  const [open, setOpen] = useState<string | null>(null);
  const entries = useMemo(() => (index?.entries ?? []).filter(e => `${e.name} ${germanName(e.name)}`.toLowerCase().includes(query.trim().toLowerCase())), [index, query]);
  if (error) return <EmptyState icon={<CloudDownload />} title="Katalog nicht erreichbar" text={error} action={<Button onClick={retry}>Nochmal versuchen</Button>} />;
  if (!index) return <div class="tile-grid">{[0, 1, 2, 3].map(() => <Skeleton h={190} r={18} />)}</div>;
  const openEntry = index.entries.find(e => e.slug === open);
  return (
    <div class="stack">
      {(["white", "black"] as Side[]).map(side => {
        const list = entries.filter(e => e.color === side);
        if (!list.length) return null;
        return (
          <section class="stack stack--sm">
            <h2 class="section-title">{side === "white" ? "Mit Weiß" : "Mit Schwarz"}</h2>
            <div class="tile-grid">
              {list.map(e => {
                const tile = <Tile key={e.slug} e={e} active={active.includes(e.slug)} busy={pending.includes(e.slug)} stats={stats[e.slug]}
                  pressed={quickSelect ? active.includes(e.slug) : undefined} onTap={() => quickSelect ? void toggle(e.slug) : setOpen(e.slug)} />;
                return !quickSelect || !e.hash ? tile : (
                  <div class="tile-cell" key={e.slug}>
                    {tile}
                    <button type="button" class="tile-cell__info" aria-label={`Infos zu ${germanName(e.name)}`} onClick={() => setOpen(e.slug)}><Info aria-hidden="true" /></button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      {!entries.length && <EmptyState icon={<Search />} title="Nichts gefunden" text="Versuche einen anderen Namen." />}
      {openEntry && (
        <Details e={openEntry} active={active.includes(openEntry.slug)} busy={pending.includes(openEntry.slug)} stats={stats[openEntry.slug]}
          onToggle={() => { void toggle(openEntry.slug); if (quickSelect) setOpen(null); }} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}

export function OpeningsScreen() {
  const catalog = useCatalog();
  const [query, setQuery] = useState("");
  const [lessonsDone, setLessonsDone] = useState<string[]>([]);
  useEffect(() => {
    void loadLessonsDone().then(setLessonsDone);
  }, []);
  const alleFertig = lessonsDone.length > 0 && LESSONS.every(l => lessonsDone.includes(l.id));
  return (
    <main class="screen stack">
      <header class="stack stack--sm">
        <h1 class="title-xl">Eröffnungen</h1>
        <p class="muted">Wähle, was du trainieren willst. Die Karten kommen automatisch.</p>
      </header>
      <label class="search">
        <Search aria-hidden="true" />
        <input class="input" type="search" placeholder="Eröffnung suchen" value={query} onInput={e => setQuery((e.target as HTMLInputElement).value)} />
      </label>
      <OpeningsGrid catalog={catalog} query={query} />
      {alleFertig && (
        <section class="home-zeile">
          <GraduationCap aria-hidden="true" />
          <span class="grow">Grundlagen wiederholen</span>
          <Button variant="secondary" size="sm" onClick={() => navigate("basics")}>Wiederholen</Button>
        </section>
      )}
    </main>
  );
}
