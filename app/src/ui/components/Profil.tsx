import { RotateCw } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { ERFOLGE } from "../../core/erfolge";
import { errorText } from "../../core/leaderboard";
import { LEAGUE_TIERS } from "../../core/league";
import { ladeProfil, type Profil } from "../../core/profil";
import { BlitzIcon, zahl } from "./Blitz";
import { Button } from "./Button";
import { Sheet, Skeleton } from "./Feedback";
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
                <ErfolgWappen familie={def.familie} stufe={def.stufe} gesperrt={!ok} />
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
      <p>Wer in der Rangliste auf deinen Namen tippt, sieht dein Profil: Tage trainiert, längste Tage-Serie, gemeisterte Karten und Fallen, deine Errungenschaften, dazu Blitze, Rekord in Folge und Liga.</p>
      <p class="faint">Diese Zahlen schicken wir erst, wenn du „Verstanden“ tippst. Willst du das nicht, lösch deinen Namen aus der Rangliste. <PrivacyLink /></p>
      <Button variant="primary" block onClick={onOk}>Verstanden</Button>
      <Button variant="ghost" block onClick={onDelete}>Aus der Rangliste löschen</Button>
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
        <ProfilInhalt profil={profil!} />
      )}
    </Sheet>
  );
}
