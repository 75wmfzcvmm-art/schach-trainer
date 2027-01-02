/** Feier, wenn eine Errungenschaft neu erreicht ist: Medaille kommt mit Nachfedern, Strahlen und Glanz, dazu Konfetti, Ton und Vibration.
 *  Liegt über allem (App.tsx), zeigt mehrere nacheinander. Antippen oder „Weiter“ schließt. Bei „weniger Bewegung“ nur Einblenden. */
import { signal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import type { ErfolgDef } from "../../core/erfolge";
import { playSound } from "../../core/audio";
import { haptic } from "../../core/haptics";
import { Button } from "./Button";
import { Konfetti } from "./Effekte";
import { filmLaeuft } from "./ReiseFilm";
import { ErfolgWappen } from "./Wappen";

export const neueErfolge = signal<ErfolgDef[]>([]);
export const zeigeErfolge = (neu: ErfolgDef[]) => { if (neu.length) neueErfolge.value = [...neueErfolge.value, ...neu]; };

const STUFE = ["Bronze", "Silber", "Gold"] as const;

export function ErfolgFeier() {
  const liste = neueErfolge.value;
  // Der Reisefilm am Rundenende läuft erst zu Ende
  const d = filmLaeuft.value ? undefined : liste[0];
  const weiter = () => { neueErfolge.value = neueErfolge.value.slice(1); };
  useEffect(() => {
    if (!d) return;
    // Ton und Vibration genau dann, wenn die Medaille einschlägt (siehe --erfolg-schlag)
    const t = setTimeout(() => { playSound("done"); haptic("success"); }, 260);
    document.querySelector<HTMLButtonElement>(".erfolg-feier__knopf button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") weiter(); };
    addEventListener("keydown", onKey);
    return () => { clearTimeout(t); removeEventListener("keydown", onKey); };
  }, [d?.id]);
  if (!d) return null;
  const breite = typeof window !== "undefined" ? window.innerWidth : 390;
  const hoehe = typeof window !== "undefined" ? window.innerHeight : 780;
  return (
    <div class="erfolg-feier" key={d.id} role="dialog" aria-modal="true" aria-labelledby="erfolg-name" aria-describedby="erfolg-text" onClick={weiter}>
      <div class="erfolg-feier__karte" data-stufe={d.stufe}>
        <div class="erfolg-feier__buehne" aria-hidden="true">
          <span class="erfolg-feier__strahlen" />
          <span class="erfolg-feier__ring" />
          <span class="erfolg-feier__wappen">
            <ErfolgWappen familie={d.familie} stufe={d.stufe} ziel={d.ziel} size={176} />
            <span class="erfolg-feier__glanz" />
          </span>
        </div>
        <span class="erfolg-feier__anlass">{d.familie === "liga" ? "Aufgestiegen!" : `Neue Errungenschaft in ${STUFE[d.stufe]}`}</span>
        <h2 id="erfolg-name" class="title-xl erfolg-feier__name">{d.name}</h2>
        <p id="erfolg-text" class="muted erfolg-feier__text">{d.text}</p>
        <div class="erfolg-feier__knopf">
          <Button variant="primary" size="lg" block onClick={(e: Event) => { e.stopPropagation(); weiter(); }}>
            {liste.length > 1 ? `Weiter (${liste.length - 1} mehr)` : "Super!"}
          </Button>
        </div>
      </div>
      <Konfetti count={d.stufe === 2 ? 44 : 28} originX={breite / 2} originY={hoehe / 2 - 110} />
    </div>
  );
}
