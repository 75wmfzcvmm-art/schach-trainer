/** Einstellungen: Konto (anmelden mit Apple, Google oder E-Mail, abmelden, löschen) und der Name in der Rangliste. */
import { Mail } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { accountChanged, APPLE_HINT, deleteAccount, signOut } from "../../core/account";
import { accountProviders, accountsEnabled, requestCode, startLogin, storedSession, verifyCode, type Session } from "../../core/auth";
import { errorText, getPlayer, leaderboardEnabled, oldPlayer, removeMe, removeOldPlayer, type Player } from "../../core/leaderboard";
import { syncChoice, syncNow } from "../../core/sync";
import { afterLogin, loginBusy } from "../login";
import { TERMS_URL } from "../notices";
import { Button } from "./Button";
import { toast } from "./Feedback";
import { NamePicker } from "./Leaderboard";
import { AppleButton, GoogleButton } from "./LoginButtons";
import { PrivacyLink } from "./PrivacyLink";

export function AccountPanel() {
  return <>{accountsEnabled() && <AccountSection />}<RankingSection /></>;
}

function RankingSection() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [old, setOld] = useState<Player | null>(null);
  const [renaming, setRenaming] = useState(false);
  const version = accountChanged.value;
  useEffect(() => {
    if (!leaderboardEnabled()) return;
    void getPlayer().then(p => setPlayer(p ?? null));
    void oldPlayer().then(p => setOld(p ?? null));
  }, [version]);
  if (!leaderboardEnabled() || !(player || old)) return null;
  return <section class="stack stack--sm">
    <h2 class="section-title">Rangliste</h2>
    <div class="panel stack">
      {player && <>
        <div class="row row--between"><span class="faint">Dein Name</span><strong>{player.name}</strong></div>
        {renaming
          ? <NamePicker action="rename" initial={player.name} onDone={name => { setPlayer({ ...player, name }); setRenaming(false); toast("Name geändert."); }} />
          : <Button block onClick={() => setRenaming(true)}>Name ändern</Button>}
        <Button variant="ghost" block onClick={() => {
          if (!confirm("Deinen Eintrag aus der Rangliste löschen?")) return;
          removeMe().then(() => { setPlayer(null); toast("Du bist nicht mehr in der Rangliste."); }, e => toast(errorText(e)));
        }}>Aus der Rangliste löschen</Button>
      </>}
      {old && <>
        <p class="faint">Dein früherer Name „{old.name}“ steht noch in der Rangliste.</p>
        <Button block onClick={() => { removeOldPlayer().then(() => { setOld(null); toast("Früherer Name gelöscht."); }, e => toast(errorText(e))); }}>„{old.name}“ löschen</Button>
      </>}
    </div>
  </section>;
}

function AccountSection() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const version = accountChanged.value;
  useEffect(() => { void storedSession().then(setSession, () => setSession(null)); }, [version]);
  if (session === undefined) return null;
  return <section class="stack stack--sm">
    <h2 class="section-title">Konto</h2>
    <div class="panel stack">{session ? <SignedIn session={session} /> : <SignIn />}</div>
  </section>;
}

/** Aktion mit Sperre gegen Doppeltipp und Fehlermeldung darunter; „Abgebrochen“ ist kein Fehler. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (job: () => Promise<unknown>) => {
    setBusy(true); setError("");
    try { await job(); } catch (e) { if ((e as Error).message !== "login_cancelled") setError(errorText(e)); } finally { setBusy(false); }
  };
  return { busy, error, run, clear: () => setError("") };
}

function SignIn() {
  const providers = accountProviders();
  const [age, setAge] = useState(false);
  const [step, setStep] = useState<"choose" | "mail" | "code">(providers.length === 1 && providers[0] === "email" ? "mail" : "choose");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const { busy: working, error, run, clear } = useAction();
  const busy = working || loginBusy.value;
  const off = !age || busy;
  const withProvider = (p: "google" | "apple") => void run(async () => { await startLogin(p); if (await storedSession()) await afterLogin(); });
  const go = (to: "choose" | "mail") => { clear(); setStep(to); };
  const send = () => run(async () => { await requestCode(email); setCode(""); setStep("code"); });

  if (step === "code") return <form class="stack" onSubmit={e => { e.preventDefault(); void run(async () => { await verifyCode(email, code); await afterLogin(); }); }}>
    <label class="field"><span>Code aus der E-Mail an {email.trim()}</span>
      <input class="input" inputMode="numeric" autocomplete="one-time-code" maxLength={10} value={code} onInput={e => setCode((e.target as HTMLInputElement).value.replace(/\D/g, ""))} /></label>
    {error && <p role="alert" class="lb-error">{error}</p>}
    <Button type="submit" variant="primary" block disabled={busy || code.length < 6}>Anmelden</Button>
    <Button variant="ghost" block disabled={busy} onClick={() => void send()}>Neuen Code senden</Button>
    <Button variant="ghost" block disabled={busy} onClick={() => go("mail")}>Andere Adresse</Button>
  </form>;

  return <>
    <p class="faint">Sichert deinen Lernstand und bringt ihn auf deine anderen Geräte. Freiwillig.</p>
    <label class="row age-check"><input type="checkbox" checked={age} onChange={e => setAge((e.target as HTMLInputElement).checked)} /><span>Ich bin mindestens 16 Jahre alt</span></label>
    {!age && <p class="faint">Unter 16 nutzt du Zugzy ohne Konto.</p>}
    {step === "mail" ? <form class="stack" onSubmit={e => { e.preventDefault(); void send(); }}>
      <label class="field"><span>E-Mail</span>
        <input class="input" type="email" autocomplete="email" autocapitalize="none" value={email} onInput={e => setEmail((e.target as HTMLInputElement).value)} /></label>
      <Button type="submit" variant="primary" block disabled={off || !/^\S+@\S+\.\S+$/.test(email.trim())}>Code senden</Button>
      {providers.length > 1 && <Button variant="ghost" block disabled={busy} onClick={() => go("choose")}>Zurück</Button>}
    </form> : <>
      {providers.includes("apple") && <AppleButton disabled={off} onClick={() => withProvider("apple")} />}
      {providers.includes("google") && <GoogleButton disabled={off} onClick={() => withProvider("google")} />}
      {providers.includes("email") && <Button icon={<Mail />} block disabled={off} onClick={() => go("mail")}>Mit E-Mail anmelden</Button>}
    </>}
    {error && <p role="alert" class="lb-error">{error}</p>}
    <p class="faint">Mit dem Anmelden stimmst du den <a href={TERMS_URL} target="_blank" rel="noopener">Nutzungsbedingungen</a> zu. <PrivacyLink /></p>
  </>;
}

function SignedIn({ session }: { session: Session }) {
  const { busy, error, run } = useAction();
  return <>
    <div class="row row--between"><span class="faint">Angemeldet</span><strong class="account-mail">{session.email || "Apple"}</strong></div>
    {syncChoice.value
      ? <div class="stack stack--sm" role="status">
        <p>Auf diesem Gerät ist schon ein Lernstand. Mit deinem Konto zusammenführen? Das geht nicht rückgängig.</p>
        <Button variant="primary" block disabled={busy} onClick={() => void run(() => syncNow({ pull: true, merge: true }))}>Zusammenführen</Button>
      </div>
      : <p class="faint">Dein Lernstand wird in deinem Konto gesichert.</p>}
    <Button block disabled={busy} onClick={() => void run(async () => { await signOut(); toast("Abgemeldet. Dein Lernstand bleibt auf diesem Gerät."); })}>Abmelden</Button>
    <Button variant="ghost" block disabled={busy} onClick={() => {
      if (confirm("Auf allen Geräten abmelden? Gut, wenn du ein Gerät verloren hast.")) void run(async () => { await signOut(true); toast("Überall abgemeldet."); });
    }}>Auf allen Geräten abmelden</Button>
    <Button variant="ghost" block disabled={busy} onClick={() => {
      if (!confirm("Konto, gesicherten Lernstand und Ranglisten-Name sofort löschen? Das geht nicht rückgängig. Der Lernstand auf diesem Gerät bleibt.")) return;
      void run(async () => { const { apple } = await deleteAccount(); toast(apple ? APPLE_HINT : "Konto gelöscht.", apple ? 10_000 : undefined); });
    }}>Konto löschen</Button>
    {error && <p role="alert" class="lb-error">{error}</p>}
  </>;
}
