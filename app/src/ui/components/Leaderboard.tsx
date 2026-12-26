import type { ComponentChildren } from "preact";
import { useId, useState } from "preact/hooks";
import { errorText, MIN_AGE, registerName, renameMe, validName, type Row, type Sort } from "../../core/leaderboard";
import { BlitzIcon, zahl } from "./Blitz";
import { registerAccountName } from "../../core/account";
import { accountsEnabled, storedSession } from "../../core/auth";
import { istBlockiert } from "../../core/melden";
import { Button } from "./Button";
import { LEADERBOARD_NOTE, TERMS_URL } from "../notices";
import { PrivacyLink } from "./PrivacyLink";

/** Namenswahl (Anmelden oder Umbenennen). */
export function NamePicker({ initial = "", action, onDone }: { initial?: string; action: "register" | "rename"; onDone: (name: string) => void }) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [adult, setAdult] = useState(false);
  const joining = action !== "rename";
  const noteId = useId();
  const submit = async () => {
    if (joining && !adult) return;
    const n = name.trim();
    const bad = validName(n);
    if (bad) { setError(bad); return; }
    setBusy(true);
    try {
      if (action === "rename") await renameMe(n);
      else if (accountsEnabled() && await storedSession()) await registerAccountName(n);   // angemeldet: gleich mit dem Konto verbinden
      else await registerName(n);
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
      <p class="faint" id={noteId}>{LEADERBOARD_NOTE} <PrivacyLink /></p>
      {joining && <AgeCheck checked={adult} onChange={setAdult} />}
      {joining && <p class="faint">Keine beleidigenden Namen. Wer mitmacht, stimmt den <a href={TERMS_URL} target="_blank" rel="noopener">Nutzungsbedingungen</a> zu.</p>}
      {error && <p class="lb-error" role="alert">{error}</p>}
      <Button type="submit" variant="primary" block disabled={busy || (joining && !adult)}>{joining ? "Mitmachen" : "Speichern"}</Button>
    </form>
  );
}

/** Bestätigung „mindestens 16“: ohne Häkchen kein Eintrag in die Rangliste. */
export function AgeCheck({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return <>
    <label class="row age-check">
      <input type="checkbox" checked={checked} onChange={e => onChange((e.target as HTMLInputElement).checked)} />
      <span>Ich bin mindestens {MIN_AGE} Jahre alt</span>
    </label>
    {!checked && <p class="faint">Die Rangliste ist erst ab {MIN_AGE}. Trainieren kannst du in jedem Alter.</p>}
  </>;
}

/** Wert einer Zeile: Blitze insgesamt oder meiste Karten in Folge (wie „Serie ×N“ auf Heute). */
function RowValue({ row, sort }: { row: Row; sort: Sort }) {
  if (sort === "blitze") {
    const n = row.blitze ?? 0;
    return <span class="lb-value blitz num" role="img" aria-label={`${zahl(n)} Blitze gesammelt`}><BlitzIcon />{zahl(n)}</span>;
  }
  return <span class="lb-value num" role="img" aria-label={`${row.combo} Karten in Folge`}>×{row.combo}</span>;
}

/** Platz, Name und Wert; mit `onOpen` ein Knopf, der das Profil öffnet (mindestens 44 px hoch). */
export function RowMain({ id, onOpen, children }: { id?: string; onOpen?: () => void; children: ComponentChildren }) {
  return id && onOpen
    ? <button type="button" class="lb-row__main lb-row__main--btn" onClick={onOpen}>{children}</button>
    : <span class="lb-row__main">{children}</span>;
}

/** Name in einer Zeile; blockierte Spieler behalten ihren Platz, aber ohne Namen. */
export function RowName({ id, name, children }: { id?: string; name: string; children?: ComponentChildren }) {
  return istBlockiert(id)
    ? <span class="lb-name lb-name--blockiert">Blockiert{children}</span>
    : <span class="lb-name">{name}{children}</span>;
}

/** Ranglisten-Zeilen; die eigene Zeile ist hervorgehoben. Antippen öffnet das Profil (`onOpen`). */
export function LeaderboardList({ rows, sort = "combo", onOpen }: { rows: Row[]; sort?: Sort; onOpen?: (r: Row) => void }) {
  return (
    <ol class="lb-list" aria-label={sort === "blitze" ? "Rangliste: Blitze gesammelt" : "Rangliste: Karten in Folge"}>
      {rows.map(r => (
        <li key={`${r.rank}-${r.name}`} class={`lb-row ${r.me ? "lb-row--me" : ""}`} aria-current={r.me ? "true" : undefined}>
          <RowMain id={r.id} onOpen={onOpen && !istBlockiert(r.id) ? () => onOpen(r) : undefined}>
            <span class="lb-rank num">{r.rank <= 3 ? <span class={`lb-platz lb-platz--${r.rank}`}>{r.rank}</span> : r.rank}</span>
            <RowName id={r.id} name={r.name} />
            <RowValue row={r} sort={sort} />
          </RowMain>
        </li>
      ))}
    </ol>
  );
}
