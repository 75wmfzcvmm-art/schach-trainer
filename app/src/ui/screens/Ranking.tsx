import { RotateCw, Trophy } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { errorText, flushCheckIns, getPlayer, leaderboardEnabled, topList, type Player, type Row } from "../../core/leaderboard";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Feedback";
import { LeaderboardList, NamePicker } from "../components/Leaderboard";

/** So viele Plätze zeigt der Reiter (mehr gibt der Server nicht her); der eigene kommt immer dazu. */
const LIMIT = 100;

/** Reiter „Rangliste“: erst Name wählen, dann die ganze Liste mit dem eigenen Platz. */
export function RankingScreen() {
  const [player, setPlayer] = useState<Player | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    setError(null);
    const me = await getPlayer();
    setPlayer(me ?? null);
    if (!me) return;
    await flushCheckIns().catch(() => undefined);
    topList(LIMIT).then(setRows, e => setError(errorText(e)));
  };
  useEffect(() => { if (leaderboardEnabled()) void load(); }, []);
  const mine = rows?.find(r => r.me);

  return (
    <main class="screen stack ranking">
      <header>
        <span class="eyebrow">Karten in Folge richtig</span>
        <h1 class="title-xl">Rangliste</h1>
      </header>
      {!leaderboardEnabled() ? (
        <p class="faint">Die Rangliste ist gerade nicht verfügbar.</p>
      ) : player === undefined ? (
        <Skeleton h={240} r={18} />
      ) : !player ? (
        <section class="panel stack lb-card">
          <p class="lb-intro"><Trophy aria-hidden="true" /> Wer löst die meisten Karten in Folge richtig? Wähle einen Namen und mach mit.</p>
          <NamePicker action="register" onDone={() => void load()} />
        </section>
      ) : error ? (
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
            <LeaderboardList rows={rows} />
          </section>
        </>
      )}
    </main>
  );
}
