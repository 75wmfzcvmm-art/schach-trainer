import { Ban, Flag, RotateCw } from "lucide-preact";
import { useEffect, useId, useRef, useState } from "preact/hooks";
import { ERFOLGE } from "../../core/erfolge";
import { errorText, getPlayer } from "../../core/leaderboard";
import { LEAGUE_TIERS } from "../../core/league";
import { blockiere, MELDE_GRUENDE, meldeMail, meldeName, type MeldeGrund } from "../../core/melden";
import { ladeProfil, type Profil } from "../../core/profil";
import { BlitzIcon, zahl } from "./Blitz";
import { Button } from "./Button";
import { Sheet, Skeleton, toast } from "./Feedback";
import { PrivacyLink } from "./PrivacyLink";
import { ErfolgWappen, LigaWappen } from "./Wappen";

const tierName = (tier: number) => LEAGUE_TIERS[Math.max(0, Math.min(LEAGUE_TIERS.length - 1, tier))];
const wert = (n: number | null) => (n === null ? "–" : zahl(n));

/** Inhalt eines Profils (ohne Laden): Liga, Zahlen-Kacheln, Raster der Errungenschaften. Auch in #/kit. */
export function ProfilInhalt({ profil }: { profil: Profil }) {
  const p = profil;
  const da = new Set(p.achievements ?? []);
  const erreicht = ERFOLGE.filter(d => da.has(d.id)).length;
  const kacheln: { label: string; wert: string; blitz?: boolean }[] = [
    { label: "Blitze gesamt", wert: zahl(p.blitze), blitz: true },
    { label: "Rekord in Folge", wert: `×${zahl(p.combo)}` },
    { label: "Tage trainiert", wert: wert(p.days) },
    { label: "Längste Tage-Serie", wert: wert(p.longest) },
    { label: "Karten gemeistert", wert: wert(p.mastered) },
    { label: "Fallen gemeistert", wert: wert(p.traps) },
  ];
  return (
    <div class="stack profil">
      <section class={`panel league-head league-head--t${p.tier} profil__kopf`}>
        <LigaWappen tier={p.tier} size={56} class="league-head__icon" />
        <div class="league-head__text">
          <strong class="league-head__tier">Liga {tierName(p.tier)}</strong>
          {p.streak > 0 && <span class="faint">{p.streak === 1 ? "1 Tag in Folge dabei" : `${p.streak} Tage in Folge dabei`}</span>}
        </div>
      </section>
      <dl class="profil__kacheln">
        {kacheln.map(k => (
          <div class="profil__kachel" key={k.label}>
            <dt>{k.label}</dt>
            <dd class={`num ${k.blitz ? "blitz" : ""}`}>{k.blitz && <BlitzIcon />}{k.wert}</dd>
          </div>
        ))}
      </dl>
      {p.days === null && <p class="faint">{p.me ? "Deine weiteren Zahlen erscheinen, sobald du den Hinweis zum Profil bestätigt hast." : `${p.name} zeigt noch keine weiteren Zahlen.`}</p>}
      <section class="stack stack--sm">
        <div class="album__kopf-seite">
          <h3 class="title-md">Errungenschaften</h3>
          <span class="stand num">{erreicht} / {ERFOLGE.length}</span>
        </div>
        <div class="erfolge__raster">
          {ERFOLGE.map(def => {
            const ok = da.has(def.id);
            return (
              <div key={def.id} class={`erfolg ${ok ? "" : "erfolg--gesperrt"}`} role="img"
                aria-label={ok ? `${def.name}, erreicht – ${def.text}` : `Noch nicht erreicht: ${def.name} – ${def.text}`}>
                <ErfolgWappen familie={def.familie} stufe={def.stufe} ziel={def.ziel} gesperrt={!ok} />
                <span class="erfolg__name" aria-hidden="true">{def.name}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** Einmaliger Hinweis für Spieler, die schon vor den Profilen in der Rangliste waren. Erst nach „Verstanden“ wird gemeldet. */
export function ProfilHinweis({ onOk, onDelete }: { onOk: () => void; onDelete: () => void }) {
  return (
    <section class="panel stack stack--sm lb-card profil-hinweis" aria-labelledby="profil-hinweis-titel">
      <strong id="profil-hinweis-titel">Neu: dein Profil</strong>
      <p>Alle in der Rangliste können dein Profil sehen: Blitze, Rekord, Liga, Trainingstage, Tage-Serie, gemeisterte Karten und Fallen, Errungenschaften.</p>
      <p class="faint">Gesendet wird erst, wenn du „Verstanden“ tippst. <PrivacyLink /></p>
      <Button variant="primary" block onClick={onOk}>Verstanden</Button>
      <Button variant="ghost" block onClick={onDelete}>Aus der Rangliste löschen</Button>
    </section>
  );
}

/** Unten im Profil anderer Spieler: Namen melden oder den Spieler auf diesem Gerät blockieren. */
function MeldenOderBlockieren({ id, name, onBlocked }: { id: string; name: string; onBlocked: () => void }) {
  const [offen, setOffen] = useState(false);
  /** Eigener Name in der Rangliste? null = noch nicht nachgesehen. */
  const [dabei, setDabei] = useState<boolean | null>(null);
  const [grund, setGrund] = useState<MeldeGrund>("offensive");
  const [stand, setStand] = useState<"bereit" | "sendet" | "fertig">("bereit");
  const [error, setError] = useState<string | null>(null);
  const feld = useId();
  /** Sofort gesperrt, nicht erst beim nächsten Zeichnen: schnelles Doppeltippen sendet nur einmal. */
  const laeuft = useRef(false);
  useEffect(() => { void getPlayer().then(p => setDabei(!!p)); }, []);
  const mail = <a class="link" href={meldeMail(name)}>per E-Mail melden</a>;
  const senden = async () => {
    if (laeuft.current) return;
    laeuft.current = true;
    setStand("sendet"); setError(null);
    try { await meldeName(id, grund); setStand("fertig"); }
    catch (e) { setError(errorText(e)); setStand("bereit"); }
    finally { laeuft.current = false; }
  };
  const sperren = async () => {
    await blockiere({ id, name });
    toast("Name ausgeblendet.");
    onBlocked();
  };
  return (
    <section class="stack stack--sm profil__melden" aria-label="Melden oder blockieren">
      {stand === "fertig" ? (
        <p role="status">Danke, wir sehen uns das an.</p>
      ) : offen && dabei !== null && (dabei ? (<>
        <label class="field" for={feld}><span>Was stimmt nicht?</span>
          <select id={feld} class="input" value={grund} onChange={e => setGrund(e.currentTarget.value as MeldeGrund)}>
            {MELDE_GRUENDE.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </label>
        {error && <p class="lb-error" role="alert">{error} Oder {mail}.</p>}
        <Button variant="primary" block disabled={stand === "sendet"} onClick={() => void senden()}>Meldung senden</Button>
        <Button variant="ghost" block onClick={() => { setOffen(false); setError(null); }}>Abbrechen</Button>
      </>) : (
        <p>Dafür brauchst du einen Namen in der Rangliste. Oder {mail}.</p>
      ))}
      <div class="profil__aktionen">
        {!offen && stand !== "fertig" && <Button size="sm" variant="ghost" icon={<Flag />} onClick={() => setOffen(true)}>Name melden</Button>}
        <Button size="sm" variant="ghost" icon={<Ban />} onClick={() => void sperren()}>Blockieren</Button>
      </div>
    </section>
  );
}

/** Profilblatt eines Spielers aus der Rangliste; lädt beim Öffnen. Geht auch ohne eigenen Ranglisten-Namen. */
export function ProfilBlatt({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const [profil, setProfil] = useState<Profil | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const load = () => {
    setError(null);
    setProfil(undefined);
    ladeProfil(id).then(p => (p ? setProfil(p) : setError(errorText(new Error("profile_missing")))), e => setError(errorText(e)));
  };
  useEffect(load, [id]);
  return (
    <Sheet open onClose={onClose} title={name}>
      {error ? (
        <div class="stack stack--sm">
          <p class="faint" role="status">{error}</p>
          <Button size="sm" icon={<RotateCw />} onClick={load}>Nochmal versuchen</Button>
        </div>
      ) : profil === undefined ? (
        <div class="stack" aria-busy="true"><Skeleton h={84} r={18} /><Skeleton h={180} r={18} /></div>
      ) : (
        <div class="stack">
          <ProfilInhalt profil={profil!} />
          {!profil!.me && <MeldenOderBlockieren id={id} name={name} onBlocked={onClose} />}
        </div>
      )}
    </Sheet>
  );
}
