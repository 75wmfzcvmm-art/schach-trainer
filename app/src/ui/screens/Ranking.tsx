import { RotateCw, Trophy } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { ageConfirmed, confirmAge, errorText, flushCheckIns, getPlayer, leaderboardEnabled, MIN_AGE, removeMe, topList, type Player, type Row, type Sort } from "../../core/leaderboard";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Feedback";
import { LeaderboardList, NamePicker } from "../components/Leaderboard";
import { LeagueView } from "../components/League";
import { ProfilBlatt, ProfilHinweis } from "../components/Profil";
import { bestaetigeProfilHinweis, profilHinweisGesehen } from "../../core/profil";
import { blockierte, gibFrei, ladeBlockierte } from "../../core/melden";
import { logView } from "../../core/practiceLog";

/** So viele Plätze zeigt der Reiter (mehr gibt der Server nicht her); der eigene kommt immer dazu. */
const LIMIT = 100;

/** Die Listen der Rangliste: zwei für alle, dazu die eigene Wochenliga. */
type View = Sort | "liga";
const VIEWS: { id: View; label: string; text: string }[] = [
  { id: "blitze", label: "Blitze", text: "Insgesamt gesammelte Blitze" },
  { id: "combo", label: "In Folge", text: "Meiste Karten in Folge richtig" },
  { id: "liga", label: "Liga", text: "Wochenliga" },
];

/** Reiter „Rangliste“: erst Name wählen, dann die ganze Liste mit dem eigenen Platz. */
export function RankingScreen() {
  useEffect(() => { void logView("ranking").catch(() => undefined); }, []);
  const [player, setPlayer] = useState<Player | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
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
    await ladeBlockierte();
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
        <h1 class="title-xl">Rangliste</h1>
        <p class="muted">{VIEWS.find(x => x.id === sort)!.text}</p>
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
          <Button variant="ghost" block onClick={() => void removeMe().then(() => { setNeedsAge(false); void load(); }, e => setError(errorText(e)))}>Ich bin jünger, Namen löschen</Button>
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
            <LeaderboardList rows={rows} sort={sort as Sort} onOpen={open} />
          </section>
        </>
        )}
      </>)}
      {leaderboardEnabled() && player !== undefined && !needsAge && <BlockierteListe />}
      {profil && <ProfilBlatt id={profil.id} name={profil.name} onClose={() => setProfil(null)} />}
    </main>
  );
}

/** Blockierte Spieler mit „Freigeben“; ohne Blockierte unsichtbar. */
function BlockierteListe() {
  const list = blockierte.value;
  if (list.length === 0) return null;
  return (
    <details class="panel lb-card blockiert">
      <summary>Blockierte Spieler ({list.length})</summary>
      <ul class="blockiert__liste">
        {list.map(b => (
          <li key={b.id}>
            <span class="lb-name">{b.name}</span>
            <Button size="sm" variant="ghost" aria-label={`${b.name} freigeben`} onClick={() => void gibFrei(b.id)}>Freigeben</Button>
          </li>
        ))}
      </ul>
    </details>
  );
}
