import { useEffect, useState } from "preact/hooks";
import { playSound, type SoundKind } from "../../core/audio";
import { haptic } from "../../core/haptics";
import { MILESTONE_LABEL, type Milestone } from "../../core/stage";
import { Band, Funken, Schein, Stern } from "./FeierBild";

const STERNE: Record<Milestone, number> = { learned: 1, solid: 2, mastered: 3 };
/** Dauer in ms ohne Wartezeit davor: je höher die Stufe, desto länger. */
export const STUFE_MS: Record<Milestone, number> = { learned: 1300, solid: 1500, mastered: 1900 };
/** Abstand der Sterne, erster Start und Weg bis zum Aufschlag (40 % von `feier-schlag`). */
const ABSTAND_MS = 170, START_MS = 140, SCHLAG_MS = 170;

/** Wann Stern `i` aufschlägt; Ton, Vibration und Funken kommen genau dann. */
export const aufschlag = (i: number) => START_MS + i * ABSTAND_MS + SCHLAG_MS;

/**
 * Karte gelernt, sitzt oder gemeistert: Drei Mulden erscheinen, dann schlagen ein, zwei oder drei Sterne ein,
 * darunter klappt das Band mit dem Wort auf. Ohne Klicksperre und ohne eigene Höhe.
 * `unten`: untere Bretthälfte, weil oben gerade die Serie gefeiert wird.
 */
export function StufenStempel({ art, delay = 0, unten = false, onDone }: { art: Milestone; delay?: number; unten?: boolean; onDone?: () => void }) {
  const [da, setDa] = useState(false);
  const sterne = STERNE[art], letzter = aufschlag(sterne - 1);
  useEffect(() => {
    const uhren = [setTimeout(() => setDa(true), delay), setTimeout(() => onDone?.(), delay + STUFE_MS[art])];
    for (let i = 0; i < sterne; i++) uhren.push(setTimeout(() => {
      playSound(`stern${i + 1}` as SoundKind);
      haptic(i === 2 ? "success" : "move");
    }, delay + aufschlag(i)));
    return () => uhren.forEach(clearTimeout);
  }, []);
  return (
    <div class={`feier stufe stufe--${art}${unten ? " feier--unten" : ""}`}
      style={{ "--ende": `${STUFE_MS[art] - 240}ms`, "--dauer": `${STUFE_MS[art]}ms` } as Record<string, string>}>
      <span class="sr-only" role="status">Karte: {MILESTONE_LABEL[art]}</span>
      {da && (
        <div class="feier__alles" aria-hidden="true">
          <span class="feier__dunkel" />
          <div class="feier__buehne stufe__buehne">
            <span class="feier__licht" style={{ "--ab": `${letzter}ms` } as Record<string, string>}><Schein strahlen={art === "mastered"} /></span>
            {[0, 1, 2].map(i => (
              <span key={i} class={`stufe__platz stufe__platz--${i}`}>
                <span class="stufe__mulde"><Stern leer /></span>
                {i < sterne && <span class="feier__schlag" style={{ "--ab": `${START_MS + i * ABSTAND_MS}ms` } as Record<string, string>}><Stern /></span>}
                {i < sterne && <Funken anzahl={art === "mastered" ? 10 : 8} ab={aufschlag(i)} weite={i === sterne - 1 ? 105 : 75} />}
              </span>
            ))}
            <span class="feier__band" style={{ "--ab": `${letzter + 30}ms` } as Record<string, string>}><Band>{MILESTONE_LABEL[art]}</Band></span>
          </div>
        </div>
      )}
    </div>
  );
}
