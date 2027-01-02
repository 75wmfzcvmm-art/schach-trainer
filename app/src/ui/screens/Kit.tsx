import { useState } from "preact/hooks";
import { ERFOLGE } from "../../core/erfolge";
import { zeigeErfolge } from "../components/ErfolgFeier";
import { ErfolgWappen } from "../components/Wappen";
import { ProfilHinweis, ProfilInhalt } from "../components/Profil";
import { Download, Play, RotateCcw } from "lucide-preact";
import { BADGES, Badge, type BadgeKind } from "../components/Badge";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { EmptyState, Sheet, Skeleton } from "../components/Feedback";
import { Gambi, MOODS } from "../components/Gambi";
import { OpeningCharacter, PERSONA_OF } from "../components/OpeningCharacter";
import { ProgressRing } from "../components/ProgressRing";
import { StreakFlame } from "../components/StreakFlame";
import { MiniBoard } from "../components/MiniBoard";
import { SERIE_SCHLAG_MS, SerieFeier } from "../components/SerieFeier";
import { StufenStempel } from "../components/StufenStempel";
import type { Milestone } from "../../core/stage";
import { journeyProgress, type JourneyProgress } from "../../core/journey";
import { validatePack } from "../../core/pack";
import { DEFAULT_SETTINGS } from "../../core/settings";
import { ReiseFilm, type FilmDaten } from "../components/ReiseFilm";
import { loadJourney } from "../journeys";

/** Nur im Entwicklungs-Build: alle Bausteine auf einen Blick (#/kit). */
const KIT_PROFIL = { name: "Lena-K", blitze: 12480, combo: 37, tier: 3, streak: 12, days: 64, longest: 21, mastered: 182, traps: 14,
  achievements: ["tage-3", "tage-7", "serie-10", "fallen-1", "blitze-500", "treue-10"], me: false };

/** Reisefilm vom Rundenende abspielen: `von` und `bis` sind gesehene Karten. */
function FilmProbe() {
  const [film, setFilm] = useState<FilmDaten | null>(null);
  const los = async (slug: string, von: number, bis: number) => {
    const journey = (await loadJourney(slug))!;
    const { cards } = validatePack(await (await fetch(`${import.meta.env.BASE_URL}packs/${slug}.json`)).json());
    const base = journeyProgress(cards, new Map(), { ...DEFAULT_SETTINGS, entries: [slug] }, slug, journey.places.length);
    const stand = (seen: number): JourneyProgress => { const reached = base.places.filter(p => p.at <= seen).length; return { ...base, seen, reached, toNext: (base.places[reached]?.at ?? seen) - seen }; };
    setFilm({ journey, from: stand(von), to: stand(bis) });
  };
  return <div class="row" style={{ flexWrap: "wrap", gap: "8px" }}>
    <Button onClick={() => void los("italian-game-white", 2, 7)}>Weg</Button><Button onClick={() => void los("italian-game-white", 5, 10)}>Neuer Ort</Button>
    <Button onClick={() => void los("kings-gambit-white", 34, 39)}>Königsgambit</Button><Button onClick={() => void los("alekhine-defense-black", 44, 51)}>Ziel der Reise</Button>
    {film && <ReiseFilm {...film} onDone={() => setFilm(null)} />}
  </div>;
}

/** Feiern auf einem Brett abspielen, wie im Training. */
function FeierProbe() {
  const [f, setF] = useState<{ n: number; serie?: number; art?: Milestone } | null>(null);
  const los = (serie?: number, art?: Milestone) => setF({ n: (f?.n ?? 0) + 1, serie, art });
  return (
    <div class="stack stack--sm">
      <div class="train__top"><span style={{ flex: 1 }} /><span class="combo combo--on">×{f?.serie ?? 4}</span></div>
      <div class="train__brett" id="feier-probe" style={{ width: "100%" }}>
        <MiniBoard moves={[]} orientation="white" label="Probebrett" fen="r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 1" />
        {f?.serie && <SerieFeier key={`s${f.n}`} serie={f.serie} oben={!!f.art} />}
        {f?.art && <StufenStempel key={`k${f.n}`} art={f.art} delay={f.serie ? SERIE_SCHLAG_MS + 180 : 0} unten={!!f.serie} />}
      </div>
      <div class="row" style={{ flexWrap: "wrap", gap: "8px" }}>
        <Button onClick={() => los(undefined, "learned")}>Gelernt</Button><Button onClick={() => los(undefined, "solid")}>Sitzt</Button><Button onClick={() => los(undefined, "mastered")}>Gemeistert</Button>
        <Button onClick={() => los(5)}>×5</Button><Button onClick={() => los(10)}>×10</Button><Button onClick={() => los(100)}>×100</Button><Button onClick={() => los(5, "learned")}>×5 und Gelernt</Button>
      </div>
    </div>
  );
}

export function Kit() {
  const [profilOffen, setProfilOffen] = useState(false);
  return (
    <main class="screen stack">
      <h1 class="title-xl">Bausteine</h1>
      <FeierProbe />
      <section class="panel stack stack--sm" aria-label="Reisefilm"><span class="section-title">Reisefilm</span><FilmProbe /></section>
      <div class="row" style={{ flexWrap: "wrap", gap: "8px" }}>
        {ERFOLGE.map(d => <button type="button" class="erfolg" aria-label={`Feier zeigen: ${d.name}`} onClick={() => zeigeErfolge([d])}><ErfolgWappen familie={d.familie} stufe={d.stufe} ziel={d.ziel} size={56} /></button>)}
      </div>
      <ProfilHinweis onOk={() => undefined} onDelete={() => undefined} />
      <Button onClick={() => setProfilOffen(true)}>Profilblatt zeigen</Button>
      <Sheet open={profilOffen} onClose={() => setProfilOffen(false)} title="Lena-K"><ProfilInhalt profil={KIT_PROFIL} /></Sheet>
      <section class="panel kit-profil" aria-label="Profil (Beispiel)">
        <ProfilInhalt profil={{ name: "Lena-K", blitze: 12480, combo: 37, tier: 3, streak: 12, days: 64, longest: 21, mastered: 182, traps: 14,
          achievements: ["tage-3", "tage-7", "serie-10", "serie-25", "fallen-1", "fallen-10", "gemeistert-25", "gemeistert-100", "blitze-500", "blitze-2500", "blitze-10000", "treue-10", "treue-50", "eroeffnungen-2"], me: false }} />
      </section>
      <div class="row kit-characters" style={{ flexWrap: "wrap", gap: "10px" }}>
        {Object.keys(PERSONA_OF).map(slug => <OpeningCharacter slug={slug} color={slug.endsWith("black") ? "black" : "white"} size={84} />)}
      </div>
      <div class="row kit-gambi" style={{ flexWrap: "wrap", gap: "12px" }}>
        {MOODS.map(m => <div class="stack stack--sm" style={{ alignItems: "center" }}><Gambi mood={m} size={96} /><span class="faint">{m}</span></div>)}
      </div>
      <div class="panel panel--hero stack">
        <div class="row row--between"><span class="section-title">Serie</span><StreakFlame days={12} /></div>
        <Button variant="primary" size="lg" block icon={<Play />}>Training starten</Button>
      </div>
      <div class="row" style={{ flexWrap: "wrap" }}>
        <Button variant="secondary">Zweitrangig</Button>
        <Button variant="success">Richtig</Button>
        <Button variant="danger">Falsch</Button>
        <Button variant="ghost" icon={<RotateCcw />}>Nochmal</Button>
        <Button size="sm" icon={<Download />}>Klein</Button>
      </div>
      <Coach mood="neutral" text="Finde die Kombination." />
      <Coach mood="happy" text="Stark!" />
      <Coach mood="warn" text="Fast – schau, was jetzt droht." />
      <div class="row">
        <ProgressRing value={0.3} label="30 %" text="30" />
        <ProgressRing value={0.75} label="75 %" size={56} text="75" />
        <StreakFlame days={0} />
      </div>
      <div class="row" style={{ flexWrap: "wrap" }}>
        {(Object.keys(BADGES) as BadgeKind[]).map(k => <Badge kind={k} large />)}
      </div>
      <div class="row"><span class="chip">neutral</span><span class="chip chip--brass">Messing</span><span class="chip chip--mint">gemeistert</span><span class="chip chip--coral">fällig</span><span class="chip chip--sky">neu</span></div>
      <div class="panel stack--sm stack"><Skeleton h={22} w="60%" /><Skeleton /><Skeleton w="80%" /></div>
      <div class="panel"><EmptyState icon={<Download />} title="Noch nichts hier" text="Wähle zuerst eine Eröffnung." action={<Button variant="primary">Eröffnung wählen</Button>} /></div>
    </main>
  );
}
