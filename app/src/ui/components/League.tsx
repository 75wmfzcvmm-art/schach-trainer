import { ArrowDown, ArrowUp, RotateCw } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { pruefeErfolge } from "../../core/erfolge";
import { errorText } from "../../core/leaderboard";
import { LEAGUE_TIERS, leagueStandings, leagueStatus, type LeagueRow, type LeagueStatus } from "../../core/league";
import { sammlung } from "../features";
import { BlitzIcon, zahl } from "./Blitz";
import { Button } from "./Button";
import { zeigeErfolge } from "./ErfolgFeier";
import { Skeleton } from "./Feedback";
import { istBlockiert } from "../../core/melden";
import { RowMain, RowName } from "./Leaderboard";
import { LigaWappen } from "./Wappen";

const DAY_MS = 864e5;
const tierName = (tier: number) => LEAGUE_TIERS[Math.max(0, Math.min(LEAGUE_TIERS.length - 1, tier))];

/** „Noch 3 Tage“ bis Montag 0 Uhr; am letzten Tag „Endet heute um Mitternacht“. */
export function timeLeft(weekEnd: string, now = new Date()): string {
  const ms = Date.parse(weekEnd) - now.getTime();
  if (!(ms > 0)) return "Woche ist vorbei";
  if (ms < DAY_MS) return "Endet heute um Mitternacht";
  const days = Math.max(1, Math.round(ms / DAY_MS));   // Samstagabend: noch 1 Tag (Sonntag)
  return days === 1 ? "Noch 1 Tag" : `Noch ${days} Tage`;
}

/** Ergebnis der letzten Woche in einem Satz; null, wenn man nicht dabei war. */
export function lastWeekText(s: Pick<LeagueStatus, "tier" | "last_result">): string | null {
  if (s.last_result === 1) return `Aufgestiegen in ${tierName(s.tier)}!`;
  if (s.last_result === -1) return `Abgestiegen in ${tierName(s.tier)}`;
  if (s.last_result === 0) return `In ${tierName(s.tier)} geblieben`;
  return null;
}

const ZONE_LABEL = { up: "Aufstiegsplatz", down: "Abstiegsplatz" } as const;

function LeagueList({ rows, onOpen }: { rows: LeagueRow[]; onOpen?: (r: LeagueRow) => void }) {
  return (
    <ol class="lb-list" aria-label="Deine Liga-Gruppe">
      {rows.map(r => (
        <li key={`${r.rank}-${r.name}`} class={`lb-row league-row ${r.zone ? `league-row--${r.zone}` : ""} ${r.me ? "lb-row--me" : ""}`} aria-current={r.me ? "true" : undefined}>
          <RowMain id={r.id} onOpen={onOpen && !istBlockiert(r.id) ? () => onOpen(r) : undefined}>
            <span class="lb-rank num">{r.rank}.</span>
            <RowName id={r.id} name={r.name}>
              {r.zone && <span class="league-zone" role="img" aria-label={ZONE_LABEL[r.zone]}>{r.zone === "up" ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}</span>}
            </RowName>
            <span class="lb-value blitz num" role="img" aria-label={`${zahl(r.points)} Blitze diese Woche`}><BlitzIcon />{zahl(r.points)}</span>
          </RowMain>
        </li>
      ))}
    </ol>
  );
}

/** Was in die Liga zählt (league.ts weekPoints: nur Trainings-Blitze der Woche). */
const ZAEHLT = "Es zählen nur Blitze, die du diese Woche im Training gesammelt hast. Das Startgeschenk zählt nicht.";

/** Wochenliga: eigene Stufe, Ergebnis der Vorwoche und die eigene Gruppe mit Auf- und Abstiegsplätzen. */
export function LeagueView({ onOpen }: { onOpen?: (r: LeagueRow) => void } = {}) {
  const [status, setStatus] = useState<LeagueStatus | null | undefined>(undefined);
  const [rows, setRows] = useState<LeagueRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    setError(null);
    try {
      const s = await leagueStatus();
      setRows(s?.joined ? await leagueStandings() : []);
      setStatus(s);
      if (sammlung.on) void pruefeErfolge().then(zeigeErfolge).catch(() => undefined);   // Abzeichen für den Aufstieg
    } catch (e) {
      setError(errorText(e));
    }
  };
  useEffect(() => { void load(); }, []);

  if (error) return (
    <section class="panel stack lb-card">
      <p class="faint">{error}</p>
      <Button size="sm" icon={<RotateCw />} onClick={() => void load()}>Nochmal versuchen</Button>
    </section>
  );
  if (status === undefined) return <Skeleton h={240} r={18} />;
  if (status === null) return <p class="faint">Die Wochenliga ist gerade nicht verfügbar.</p>;
  const last = lastWeekText(status);
  return (
    <>
      <section class={`panel league-head league-head--t${status.tier}`}>
        <LigaWappen tier={status.tier} size={56} class="league-head__icon" />
        <div class="league-head__text">
          <strong class="league-head__tier">Liga {tierName(status.tier)}</strong>
          <span class="faint">{timeLeft(status.week_end)}</span>
        </div>
      </section>
      {last && <p class={`league-last ${status.last_result === 1 ? "league-last--up" : ""}`} role="status">{last}</p>}
      {!status.joined || rows.length === 0 ? (
        <section class="panel stack lb-card">
          <p class="lb-intro"><BlitzIcon /> Sammle diese Woche Blitze, dann kommst du in eine Gruppe mit bis zu 20 Spielern.</p>
          <p class="faint">{ZAEHLT}</p>
          <p class="faint">Die besten steigen am Montag auf, die letzten steigen ab.</p>
        </section>
      ) : (
        <section class="panel lb-card">
          <LeagueList rows={rows} onOpen={onOpen} />
          <p class="faint league-note">
            {status.tier < LEAGUE_TIERS.length - 1 ? "Pfeil hoch: steigt am Montag auf." : "Diamant ist die höchste Liga."}
            {status.tier > 0 ? " Pfeil runter: steigt ab." : ""}
          </p>
          <p class="faint league-note">{ZAEHLT}</p>
        </section>
      )}
    </>
  );
}
