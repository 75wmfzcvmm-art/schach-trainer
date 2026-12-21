import { ERFOLGE } from "../../core/erfolge";
import { zeigeErfolge } from "../components/ErfolgFeier";
import { ErfolgWappen } from "../components/Wappen";
import { Download, Play, RotateCcw } from "lucide-preact";
import { BADGES, Badge, type BadgeKind } from "../components/Badge";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { EmptyState, Skeleton } from "../components/Feedback";
import { Gambi, MOODS } from "../components/Gambi";
import { OpeningCharacter, PERSONA_OF } from "../components/OpeningCharacter";
import { ProgressRing } from "../components/ProgressRing";
import { StreakFlame } from "../components/StreakFlame";

/** Nur im Entwicklungs-Build: alle Bausteine auf einen Blick (#/kit). */
export function Kit() {
  return (
    <main class="screen stack">
      <h1 class="title-xl">Bausteine</h1>
      <div class="row" style={{ flexWrap: "wrap", gap: "8px" }}>
        {ERFOLGE.map(d => <button type="button" class="erfolg" aria-label={`Feier zeigen: ${d.name}`} onClick={() => zeigeErfolge([d])}><ErfolgWappen familie={d.familie} stufe={d.stufe} size={56} /></button>)}
      </div>
      <div class="row kit-characters" style={{ flexWrap: "wrap", gap: "10px" }}>
        {Object.keys(PERSONA_OF).map(slug => <OpeningCharacter slug={slug} color={slug.endsWith("black") ? "black" : "white"} size={84} />)}
      </div>
      <div class="row kit-gambi" style={{ flexWrap: "wrap", gap: "12px" }}>
        {MOODS.map(m => <div class="stack stack--sm" style={{ alignItems: "center" }}><Gambi mood={m} size={96} /><span class="faint">{m}</span></div>)}
      </div>
      <div class="panel panel--hero stack">
        <div class="row row--between"><span class="eyebrow">Serie</span><StreakFlame days={12} /></div>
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
