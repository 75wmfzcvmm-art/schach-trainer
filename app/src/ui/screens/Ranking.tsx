import { RotateCw, Trophy } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { ageConfirmed, confirmAge, errorText, flushCheckIns, getPlayer, leaderboardEnabled, MIN_AGE, removeMe, topList, type Player, type Row, type Sort } from "../../core/leaderboard";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Feedback";
import { LeaderboardList, NamePicker } from "../components/Leaderboard";
import { LeagueView } from "../components/League";
import { ProfilBlatt, ProfilHinweis } from "../components/Profil";
import { bestaetigeProfilHinweis, profilHinweisGesehen } from "../../core/profil";
import { getValidSession, reportPlayer, accountsEnabled } from "../../core/account";
import { logView } from "../../core/practiceLog";

/** So viele Plätze zeigt der Reiter (mehr gibt der Server nicht her); der eigene kommt immer dazu. */
const LIMIT = 100;

/** Die Listen der Rangliste: zwei für alle, dazu die eigene Wochenliga. */
type View = Sort | "liga";
const VIEWS: { id: View; label: string; eyebrow: string }[] = [
  { id: "blitze", label: "Blitze", eyebrow: "Insgesamt gesammelte Blitze" },
  { id: "combo", label: "In Folge", eyebrow: "Meiste Karten in Folge richtig" },
  { id: "liga", label: "Liga", eyebrow: "Wochenliga" },
];

/** Reiter „Rangliste“: erst Name wählen, dann die ganze Liste mit dem eigenen Platz. */
export function RankingScreen() {
  useEffect(() => { void logView("ranking").catch(() => undefined); }, []);
  const [player, setPlayer] = useState<Player | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [reporting, setReporting] = useState<Row | null>(null);
  const [needsAge, setNeedsAge] = useState(false);
  /** Schon dabei, aber den Hinweis zum Profil noch nicht gesehen (Einträge von vor dem 22.12.2026). */
  const [needsHinweis, setNeedsHinweis] = useState(false);
  const [sort, setSort] = useState<View>("blitze");
  /** Geöffnetes Profil (Tipp auf einen Namen). */
  const [profil, setProfil] = useState<{ id: string; name: string } | null>(null);
  const open = (r: { id?: string; name: string }) => { if (r.id) setProfil({ id: r.id, name: r.name }); };
  /** Nur die Antwort zur zuletzt gewählten Liste zählt (schnelles Umschalten). */
  const wanted = useRef<View>("blitze");
  const fetchRows = (by: View) => {
    wanted.current = by;
    if (by === "liga") return;   // die Liga lädt sich selbst
    topList(LIMIT, by).then(r => { if (wanted.current === by) setRows(r); }, e => { if (wanted.current === by) setError(errorText(e)); });
  };
  const load = async (by: View = sort) => {
    setError(null);
    const me = await getPlayer();
    setSignedIn(!!(await getValidSession()));
    setPlayer(me ?? null);
    if (!me) {   // ohne Namen: Listen zum Anschauen (ohne Liga), Profile lassen sich trotzdem öffnen
      const by2 = by === "liga" ? "blitze" : by;
      if (by2 !== sort) setSort(by2);
      fetchRows(by2);
      return;
    }
    if (!(await ageConfirmed())) { setNeedsAge(true); return; }
    setNeedsAge(false);
    setNeedsHinweis(!(await profilHinweisGesehen()));
    await flushCheckIns().catch(() => undefined);
    fetchRows(by);
  };
  const choose = (by: View) => {
    if (by === sort) return;
    setSort(by);
    setRows(null);
    setError(null);
    fetchRows(by);
  };
  useEffect(() => { if (leaderboardEnabled()) void load(); }, []);
  const mine = rows?.find(r => r.me);

  return (
    <main class="screen stack ranking">
      <header>
        <span class="eyebrow">{VIEWS.find(x => x.id === sort)!.eyebrow}</span>
        <h1 class="title-xl">Rangliste</h1>
      </header>
      {!leaderboardEnabled() ? (
        <p class="faint">Die Rangliste ist gerade nicht verfügbar.</p>
      ) : player === undefined ? (
        <Skeleton h={240} r={18} />
      ) : !player ? (<>
        <section class="panel stack lb-card">
          <p class="lb-intro"><Trophy aria-hidden="true" /> Wer sammelt die meisten Blitze, wer löst die meisten Karten in Folge? Wähle einen Namen und mach mit.</p>
          <NamePicker action="register" onDone={() => void load()} />
        </section>
        <div class="ranking__sort ranking__sort--2" role="group" aria-label="Rangliste nach">
          {VIEWS.filter(x => x.id !== "liga").map(x => <Button key={x.id} size="sm" variant={x.id === sort ? "primary" : "secondary"} aria-pressed={x.id === sort} onClick={() => choose(x.id)}>{x.label}</Button>)}
        </div>
        {error ? <p class="faint">{error}</p> : !rows ? <Skeleton h={240} r={18} /> : (
          <section class="panel lb-card"><LeaderboardList rows={rows} sort={sort as Sort} onOpen={open} /></section>
        )}
      </>) : needsAge ? (
        <section class="panel stack lb-card">
          <p>Die Rangliste ist ab jetzt erst ab {MIN_AGE} Jahren. Bitte bestätige kurz dein Alter, sonst nehmen wir deinen Namen heraus.</p>
          {error && <p class="lb-error" role="alert">{error}</p>}
          <Button variant="primary" block onClick={() => void confirmAge().then(() => load(), e => setError(errorText(e)))}>Ich bin mindestens {MIN_AGE}</Button>
          <Button variant="ghost" block onClick={() => void removeMe().then(() => { setNeedsAge(false); void load(); }, e => setError(errorText(e)))}>Ich bin jünger – Namen löschen</Button>
        </section>
      ) : (<>
        {needsHinweis && (
          <ProfilHinweis onOk={() => void bestaetigeProfilHinweis().then(() => setNeedsHinweis(false))}
            onDelete={() => { if (!confirm("Deinen Eintrag aus der Rangliste löschen?")) return; void removeMe().then(() => { setNeedsHinweis(false); void load(); }, e => setError(errorText(e))); }} />
        )}
        <div class="ranking__sort" role="group" aria-label="Rangliste nach">
          {VIEWS.map(x => <Button key={x.id} size="sm" variant={x.id === sort ? "primary" : "secondary"} aria-pressed={x.id === sort} onClick={() => choose(x.id)}>{x.label}</Button>)}
        </div>
        {sort === "liga" ? <LeagueView onOpen={open} /> : error ? (
        <section class="panel stack lb-card">
          <p class="faint">{error}</p>
          <Button size="sm" icon={<RotateCw />} onClick={() => void load()}>Nochmal versuchen</Button>
        </section>
      ) : !rows ? (
        <Skeleton h={240} r={18} />
      ) : (
        <>
          {mine && <p class="ranking__me">Dein Platz: <strong class="num">{mine.rank}</strong></p>}
          <section class="panel lb-card">
            <LeaderboardList rows={rows} sort={sort as Sort} onOpen={open} onReport={!accountsEnabled() ? undefined : r => {
              if (!signedIn) { setError("Zum Melden anmelden"); return; }
              setReporting(r);
            }} />
          </section>
          {reporting && <div class="panel stack" role="dialog" aria-modal="true" aria-label={`Name melden: ${reporting.name}`}>
            <strong>Name melden: {reporting.name}</strong><label class="field"><span>Grund</span><select class="input" id="report-reason"><option value="offensive">Beleidigend</option><option value="inappropriate">Unpassend</option><option value="other">Sonstiges</option></select></label>
            <Button block onClick={() => { const reason = (document.getElementById("report-reason") as HTMLSelectElement).value; void reportPlayer(reporting.id!, reason).then(() => { setReporting(null); setError("Danke, wir sehen uns das an."); }, e => setError(errorText(e))); }}>Melden</Button>
            <Button variant="ghost" block onClick={() => setReporting(null)}>Abbrechen</Button>
          </div>}
          {accountsEnabled() && !signedIn && <p class="faint">Zum Melden anmelden</p>}
          {error === "Danke, wir sehen uns das an." && <p role="status">{error}</p>}
        </>
        )}
      </>)}
      {profil && <ProfilBlatt id={profil.id} name={profil.name} onClose={() => setProfil(null)} />}
    </main>
  );
}
