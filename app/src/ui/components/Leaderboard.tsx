import { Zap } from "lucide-preact";
import { useId, useState } from "preact/hooks";
import { errorText, registerName, renameMe, validName, type Row } from "../../core/leaderboard";
import { registerAccountName } from "../../core/account";
import { Button } from "./Button";
import { LEADERBOARD_NOTE } from "../notices";

const MEDAL = ["🥇", "🥈", "🥉"];

/** Namenswahl (Anmelden oder Umbenennen). */
export function NamePicker({ initial = "", action, onDone }: { initial?: string; action: "register" | "rename" | "account"; onDone: (name: string) => void }) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const noteId = useId();
  const submit = async () => {
    const n = name.trim();
    const bad = validName(n);
    if (bad) { setError(bad); return; }
    setBusy(true);
    try {
      if (action === "register") await registerName(n); else if (action === "account") await registerAccountName(n); else await renameMe(n);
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
          aria-label="Dein Name für die Rangliste" aria-describedby={noteId} onInput={e => { setName((e.target as HTMLInputElement).value); setError(null); }} />
      </label>
      <p class="faint" id={noteId}>{LEADERBOARD_NOTE}</p>
      {error && <p class="lb-error" role="alert">{error}</p>}
      <Button type="submit" variant="primary" block disabled={busy}>{action === "register" ? "Mitmachen" : action === "account" ? "Weiter" : "Speichern"}</Button>
    </form>
  );
}

/** Ranglisten-Zeilen; die eigene Zeile ist hervorgehoben. */
export function LeaderboardList({ rows, onReport }: { rows: Row[]; onReport?: (r: Row) => void }) {
  return (
    <ol class="lb-list" aria-label="Rangliste">
      {rows.map(r => (
        <li key={`${r.rank}-${r.name}`} class={`lb-row ${r.me ? "lb-row--me" : ""}`} aria-current={r.me ? "true" : undefined}>
          <span class="lb-rank num">{MEDAL[r.rank - 1] ?? `${r.rank}.`}</span>
          <span class="lb-name">{r.name}</span>
          <span class="lb-streak num" aria-label={`${r.combo} Karten in Folge`}><Zap aria-hidden="true" />{r.combo}</span>
          {!r.me && r.id && onReport && <button class="btn btn--ghost btn--sm" aria-label={`Name melden: ${r.name}`} onClick={() => onReport(r)}>Melden</button>}
        </li>
      ))}
    </ol>
  );
}
