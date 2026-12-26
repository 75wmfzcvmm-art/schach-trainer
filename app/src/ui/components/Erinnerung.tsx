import { Bell, CalendarPlus } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { isValidTime, reminderIcs, REMINDER_META, type ReminderSetting } from "../../core/reminder";
import { native } from "../../core/native";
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

/** iPhone-App: tägliche Mitteilung statt Kalendertermin. false = in den iPhone-Einstellungen nicht erlaubt. */
async function setzeMitteilung(time: string): Promise<boolean> {
  if (!(await native()!.setReminder(time))) {
    toast("Mitteilungen sind aus. Erlaube sie in den iPhone-Einstellungen.", 5000);
    return false;
  }
  await putMeta(REMINDER_META, { time, at: new Date().toISOString() });
  toast(`Erinnerung an: jeden Tag um ${time} Uhr.`);
  return true;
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
    (native() ? setzeMitteilung(time) : ladeErinnerungHerunter(time).then(() => true))
      .then(ok => { if (ok) setHidden(true); }, e => toast((e as Error).message));
  };

  return (
    <section class="panel erinnerung" aria-labelledby="erinnerung-titel">
      <h2 class="erinnerung__titel" id="erinnerung-titel">Soll ich dich morgen erinnern?</h2>
      <p class="erinnerung__hinweis">{native() ? "Eine Mitteilung am Tag. Jederzeit abschaltbar." : "Ein täglicher Termin in deinem Kalender. Löschen kannst du ihn dort."}</p>
      <div class="erinnerung__zeit">
        <label class="erinnerung__uhr">
          <span>Uhrzeit</span>
          <input class="input" type="time" value={time} onInput={e => setTime((e.target as HTMLInputElement).value)} />
        </label>
      </div>
      <div class="erinnerung__knoepfe">
        {native()
          ? <Button variant="primary" icon={<Bell aria-hidden="true" />} onClick={herunter}>Erinnere mich</Button>
          : <Button variant="primary" icon={<CalendarPlus aria-hidden="true" />} onClick={herunter}>In den Kalender</Button>}
        <Button variant="ghost" onClick={nein}>Nein danke</Button>
      </div>
    </section>
  );
}

/** Zeile in den Einstellungen: Termin mit gewählter Uhrzeit erstellen, in der iPhone-App die tägliche Mitteilung. */
export function ErinnerungEinstellung() {
  const [time, setTime] = useState(DEFAULT_TIME);
  /** Nur iPhone-App: Uhrzeit der laufenden Mitteilung, sonst null. */
  const [an, setAn] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getMeta<ReminderMeta>(REMINDER_META).then(m => { if (alive && isSetting(m)) { setTime(m.time); setAn(m.time); } }, () => undefined);
    return () => { alive = false; };
  }, []);

  const erstellen = () => {
    if (!isValidTime(time)) { toast("Bitte wähle eine Uhrzeit."); return; }
    if (native()) setzeMitteilung(time).then(ok => { if (ok) setAn(time); }, e => toast((e as Error).message));
    else ladeErinnerungHerunter(time).catch(e => toast((e as Error).message));
  };
  const ausschalten = async () => {
    await native()!.clearReminder();
    await putMeta(REMINDER_META, { off: true });
    setAn(null);
    toast("Erinnerung ausgeschaltet.");
  };

  return (
    <div class="setting setting--column erinnerung-einstellung">
      <span class="setting__label">Tägliche Erinnerung<small class="faint">{native() ? (an ? `Jeden Tag um ${an} Uhr.` : "Eine Mitteilung am Tag.") : "Ein täglicher Termin in deinem Kalender."}</small></span>
      <div class="erinnerung__zeit">
        <label class="erinnerung__uhr">
          <span>Uhrzeit</span>
          <input class="input" type="time" value={time} onInput={e => setTime((e.target as HTMLInputElement).value)} />
        </label>
        {native() ? (<>
          {time !== an && <Button variant="secondary" size="sm" onClick={erstellen}>{an ? "Ändern" : "Einschalten"}</Button>}
          {an && <Button variant="ghost" size="sm" onClick={() => void ausschalten().catch(e => toast((e as Error).message))}>Ausschalten</Button>}
        </>) : <Button variant="secondary" size="sm" onClick={erstellen}>Termin erstellen</Button>}
      </div>
    </div>
  );
}
