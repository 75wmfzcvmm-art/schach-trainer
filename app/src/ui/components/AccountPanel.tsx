import { useEffect, useState } from "preact/hooks";
import { accountsEnabled, deleteAccount, getValidSession, requestCode, signOut, verifyCode, type Session } from "../../core/account";
import { exportBackup } from "../../core/backup";
import { errorText, getPlayer, leaderboardEnabled, removeMe, type Player } from "../../core/leaderboard";
import { pullProgress, pushProgress, restoreProgress } from "../../core/sync";
import { Button } from "./Button";
import { NamePicker } from "./Leaderboard";
import { toast } from "./Feedback";

export function AccountPanel() {
  if (!accountsEnabled()) return <LegacyRanking />;
  return <AccountSection />;
}

/** Bisherige Ranglisten-Verwaltung ohne Konto (bis Konten eingeschaltet sind). */
function LegacyRanking() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [renaming, setRenaming] = useState(false);
  useEffect(() => { if (leaderboardEnabled()) void getPlayer().then(p => setPlayer(p ?? null)); }, []);
  if (!leaderboardEnabled() || !player) return null;
  return <section class="stack stack--sm">
    <h2 class="section-title">Rangliste</h2>
    <div class="panel stack">
      <div class="row row--between"><span class="faint">Dein Name</span><strong>{player.name}</strong></div>
      {renaming
        ? <NamePicker action="rename" initial={player.name} onDone={name => { setPlayer({ ...player, name }); setRenaming(false); toast("Name geändert."); }} />
        : <Button block onClick={() => setRenaming(true)}>Name ändern</Button>}
      <Button variant="ghost" block onClick={() => {
        if (!confirm("Deinen Eintrag aus der Rangliste löschen?")) return;
        removeMe().then(() => { setPlayer(null); toast("Du bist nicht mehr in der Rangliste."); }, e => toast(errorText(e)));
      }}>Aus der Rangliste löschen</Button>
    </div>
  </section>;
}

function AccountSection() {
  const [session, setSession] = useState<Session | null>(null); const [player, setPlayer] = useState<Player | null>(null);
  const [age, setAge] = useState(false); const [email, setEmail] = useState(""); const [codeSent, setCodeSent] = useState(false); const [code, setCode] = useState(""); const [error, setError] = useState(""); const [conflict, setConflict] = useState<unknown>(null); const [renaming, setRenaming] = useState(false);
  const refresh = async () => { const s = await getValidSession(); setSession(s); setPlayer(await getPlayer() ?? null); };
  useEffect(() => { if (leaderboardEnabled()) void refresh(); }, []);
  if (!leaderboardEnabled()) return null;
  const login = async () => {
    setError(""); try {
      await verifyCode(email, code); await refresh();
      const remote = await pullProgress();
      const blob = await exportBackup(); const local = JSON.parse(await blob.text());
      const hasLocal = local.states?.length > 0 || local.mistakes?.length > 0 || local.progress?.days?.length > 0;
      if (remote && hasLocal) setConflict(remote.data);
      else if (remote) await restoreProgress(remote.data);
      else pushProgress();
    } catch (e) { setError(errorText(e)); }
  };
  return <section class="stack stack--sm"><h2 class="section-title">Konto</h2><div class="panel stack">
    {!session ? <>
      <p class="faint">Mit Konto: Rangliste und Sicherung deines Lernstands.</p>
      <label class="row"><input type="checkbox" checked={age} onChange={e => setAge((e.target as HTMLInputElement).checked)} /> Ich bin mindestens 16 Jahre alt</label>
      {!age && <p class="faint">Unter 16 kannst du die App ohne Konto und ohne Rangliste nutzen.</p>}
      <label class="field"><span>E-Mail</span><input class="input" type="email" autocomplete="email" value={email} onInput={e => setEmail((e.target as HTMLInputElement).value)} /></label>
      {!codeSent ? <Button block disabled={!age || !email.includes("@")} onClick={() => void requestCode(email).then(() => setCodeSent(true), e => setError(errorText(e)))}>Code senden</Button> : <>
        <label class="field"><span>Code</span><input class="input" inputMode="numeric" autocomplete="one-time-code" maxLength={6} value={code} onInput={e => setCode((e.target as HTMLInputElement).value.replace(/\D/g, "").slice(0, 6))} /></label>
        <Button block disabled={code.length !== 6} onClick={() => void login()}>Anmelden</Button>
      </>}
      {player && <><div class="row row--between"><span class="faint">Dein Name</span><strong>{player.name}</strong></div><NamePicker action="rename" initial={player.name} onDone={name => setPlayer({ ...player, name })}/><Button variant="ghost" block onClick={() => { if (!confirm("Deinen Eintrag aus der Rangliste löschen?")) return; void removeMe().then(() => { setPlayer(null); toast("Du bist nicht mehr in der Rangliste."); }, e => toast(errorText(e))); }}>Aus der Rangliste löschen</Button></>}
      {error && <p role="alert" class="lb-error">{error}</p>}
    </> : <>
      <p class="faint">{session.email}</p>
      {player ? <><div class="row row--between"><span class="faint">Dein Name</span><strong>{player.name}</strong></div>
        {renaming ? <NamePicker action="rename" initial={player.name} onDone={name => { setPlayer({ ...player, name }); setRenaming(false); }} /> : <Button block onClick={() => setRenaming(true)}>Name ändern</Button>}
      </> : <><p class="faint">Dein Name ist in der Rangliste für alle sichtbar.</p><NamePicker action="account" onDone={name => setPlayer({ id: "", secret: "", name })} /></>}
      {conflict && <div class="stack"><p>Es gibt einen gesicherten und einen lokalen Stand.</p><Button block onClick={() => { void restoreProgress(conflict).then(() => { setConflict(null); toast("Gesicherten Stand geladen."); }); }}>Gesicherten Stand laden</Button><Button variant="secondary" block onClick={() => { setConflict(null); pushProgress(); }}>Diesen Stand behalten</Button></div>}
      <Button variant="secondary" block onClick={() => void signOut().then(() => { setSession(null); setPlayer(null); })}>Abmelden</Button>
      <Button variant="ghost" block onClick={() => { if (!confirm("Konto, Name, Ranglisten-Einträge und gesicherter Lernstand werden sofort gelöscht. Dein Lernstand auf diesem Gerät bleibt.")) return; void deleteAccount().then(() => { setSession(null); setPlayer(null); }, e => setError(errorText(e))); }}>Konto löschen</Button>
      {error && <p role="alert" class="lb-error">{error}</p>}
    </>}
  </div></section>;
}
