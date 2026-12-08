import { Trophy, Zap } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import {
  errorText, flushCheckIns, getPlayer, leaderboardEnabled, registerName, renameMe, topList, validName,
  type Player, type Row,
} from "../../core/leaderboard";
import { Button } from "./Button";
import { Sheet } from "./Feedback";

const MEDAL = ["🥇", "🥈", "🥉"];

/** Namenswahl (Anmelden oder Umbenennen). */
export function NamePicker({ initial = "", action, onDone }: { initial?: string; action: "register" | "rename"; onDone: (name: string) => void }) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    const n = name.trim();
    const bad = validName(n);
    if (bad) { setError(bad); return; }
    setBusy(true);
    try {
      if (action === "register") await registerName(n); else await renameMe(n);
      onDone(n);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form class="stack stack--sm" onSubmit={e => { e.preventDefault(); void submit(); }}>
      <label class="field">
        <span class="lb-label">Dein Name für die Rangliste</span>
        <input class="input" value={name} maxLength={20} autoComplete="nickname" autoCapitalize="none"
          aria-label="Dein Name für die Rangliste" onInput={e => { setName((e.target as HTMLInputElement).value); setError(null); }} />
      </label>
      {error && <p class="lb-error" role="alert">{error}</p>}
      <Button type="submit" variant="primary" block disabled={busy}>{action === "register" ? "Mitmachen" : "Speichern"}</Button>
    </form>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ol class="lb-list">
      {rows.map(r => (
        <li class={`lb-row ${r.me ? "lb-row--me" : ""}`}>
          <span class="lb-rank num">{MEDAL[r.rank - 1] ?? `${r.rank}.`}</span>
          <span class="lb-name">{r.name}</span>
          <span class="lb-streak num" aria-label={`${r.combo} Karten in Folge`}><Zap aria-hidden="true" />{r.combo}</span>
        </li>
      ))}
    </ol>
  );
}

/** Rangliste auf „Heute“: erst Name wählen, dann Top 5 und der eigene Platz; „Alle anzeigen“ öffnet die Top 100. */
export function LeaderboardCard() {
  const [player, setPlayer] = useState<Player | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [all, setAll] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const enabled = leaderboardEnabled();
  const load = async () => {
    const me = await getPlayer();
    setPlayer(me ?? null);
    if (!me) return;
    await flushCheckIns().catch(() => undefined);
    topList(5).then(r => { setRows(r); setError(null); }, e => setError(errorText(e)));
  };
  useEffect(() => { if (enabled) void load(); }, [enabled]);
  if (!enabled || player === undefined) return null;
  return (
    <section class="stack stack--sm">
      <h2 class="eyebrow">Rangliste · Karten in Folge</h2>
      <div class="panel stack lb-card">
        {!player ? (
          <>
            <p class="lb-intro"><Trophy aria-hidden="true" /> Wer löst die meisten Karten in Folge richtig? Wähle einen Namen und mach mit.</p>
            <NamePicker action="register" onDone={() => void load()} />
          </>
        ) : error ? (
          <p class="faint">{error}</p>
        ) : !rows ? (
          <p class="faint">Rangliste lädt …</p>
        ) : (
          <>
            <Rows rows={rows} />
            <Button size="sm" variant="ghost" onClick={() => topList(100).then(setAll, e => setError(errorText(e)))}>Alle anzeigen</Button>
          </>
        )}
      </div>
      {all && (
        <Sheet open onClose={() => setAll(null)} title="Rangliste">
          <Rows rows={all} />
        </Sheet>
      )}
    </section>
  );
}
