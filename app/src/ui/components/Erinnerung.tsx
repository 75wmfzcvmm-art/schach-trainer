import { CalendarPlus } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { isValidTime, reminderIcs, REMINDER_META, type ReminderSetting } from "../../core/reminder";
import { getMeta, putMeta } from "../../data/db";
import { Button } from "./Button";
import { toast } from "./Feedback";

/** Gespeicherter Stand: eine Erinnerung, „nein danke“ oder nichts (undefined). */
type ReminderMeta = ReminderSetting | { off: true };

const DEFAULT_TIME = "19:00";
const isSetting = (m: ReminderMeta | undefined | null): m is ReminderSetting => !!m && "time" in m;
const isOff = (m: ReminderMeta | undefined | null): boolean => !!m && "off" in m && m.off === true;

/**
 * Legt den täglichen Termin als .ics-Datei an und lädt sie herunter.
 * Die Erinnerung wird danach gespeichert, damit die Karte nicht wieder erscheint.
 */
export async function ladeErinnerungHerunter(time: string): Promise<void> {
  const ics = reminderIcs({ time, now: new Date(), url: location.origin + location.pathname });
  const blob = new Blob([ics], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "zugzy-erinnerung.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Safari braucht einen kurzen Moment, bevor die Adresse ungültig werden darf.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  await putMeta(REMINDER_META, { time, at: new Date().toISOString() });
  toast("Termin erstellt – bestätige ihn in deinem Kalender.");
}

/** Karte auf „Heute“ bzw. nach der Runde: fragt einmal nach der Erinnerung. Ohne Props. */
export function ErinnerungKarte() {
  const [meta, setMeta] = useState<ReminderMeta | null | undefined>(undefined);
  const [time, setTime] = useState(DEFAULT_TIME);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let alive = true;
    getMeta<ReminderMeta>(REMINDER_META).then(m => { if (alive) setMeta(m ?? null); }, () => { if (alive) setMeta(null); });
    return () => { alive = false; };
  }, []);

  if (meta === undefined || hidden || isSetting(meta) || isOff(meta)) return null;

  const nein = () => {
    setHidden(true);
    void putMeta(REMINDER_META, { off: true }).catch(e => toast((e as Error).message));
  };
  const herunter = () => {
    if (!isValidTime(time)) { toast("Bitte wähle eine Uhrzeit."); return; }
    ladeErinnerungHerunter(time).then(() => setHidden(true), e => toast((e as Error).message));
  };

  return (
    <section class="panel erinnerung" aria-labelledby="erinnerung-titel">
      <h2 class="erinnerung__titel" id="erinnerung-titel">Soll ich dich morgen erinnern?</h2>
      <p class="erinnerung__hinweis">Zugzy legt einen täglichen Termin in deinem Kalender an. Abbestellen kannst du ihn dort.</p>
      <div class="erinnerung__zeit">
        <label class="erinnerung__uhr">
          <span>Uhrzeit</span>
          <input class="input" type="time" value={time} onInput={e => setTime((e.target as HTMLInputElement).value)} />
        </label>
      </div>
      <div class="erinnerung__knoepfe">
        <Button variant="primary" icon={<CalendarPlus aria-hidden="true" />} onClick={herunter}>In den Kalender</Button>
        <Button variant="ghost" onClick={nein}>Nein danke</Button>
      </div>
    </section>
  );
}

/** Zeile in den Einstellungen: Termin mit gewählter Uhrzeit erstellen. */
export function ErinnerungEinstellung() {
  const [time, setTime] = useState(DEFAULT_TIME);

  useEffect(() => {
    let alive = true;
    getMeta<ReminderMeta>(REMINDER_META).then(m => { if (alive && isSetting(m)) setTime(m.time); }, () => undefined);
    return () => { alive = false; };
  }, []);

  const erstellen = () => {
    if (!isValidTime(time)) { toast("Bitte wähle eine Uhrzeit."); return; }
    ladeErinnerungHerunter(time).catch(e => toast((e as Error).message));
  };

  return (
    <div class="setting setting--column erinnerung-einstellung">
      <span class="setting__label">Tägliche Erinnerung<small class="faint">Legt einen täglichen Termin in deinem Kalender an. Abbestellen kannst du ihn dort.</small></span>
      <div class="erinnerung__zeit">
        <label class="erinnerung__uhr">
          <span>Uhrzeit</span>
          <input class="input" type="time" value={time} onInput={e => setTime((e.target as HTMLInputElement).value)} />
        </label>
        <Button variant="secondary" size="sm" onClick={erstellen}>Termin erstellen</Button>
      </div>
    </div>
  );
}
