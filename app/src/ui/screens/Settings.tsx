import { Info, Bug, ChevronLeft, Compass, Download, ExternalLink, FileText, HardDrive, LifeBuoy, ShieldCheck, Upload } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { setSoundEnabled } from "../../core/audio";
import { canVibrate, setVibrationEnabled } from "../../core/haptics";
import { setVoiceEnabled } from "../../core/voice";
import { MOVE_SPEEDS } from "../../core/speed";
import { LIMITS } from "../../core/config";
import { TYPE_LABEL } from "../../core/labels";
import { loadSettings, saveSettings, type Settings } from "../../core/settings";
import { clearPracticeLog } from "../../core/practiceLog";
import type { CardType } from "../../core/types";
import { dbAvailable, storageStatus } from "../../data/db";
import { downloadBackup, restoreFromFile, SICHERN_LABEL } from "../backupActions";
import { Button } from "../components/Button";
import { ErinnerungEinstellung } from "../components/Erinnerung";
import { Stepper, Switch } from "../components/Controls";
import { toast } from "../components/Feedback";
import { MINUTE_CHOICES, minutesOf, planFor } from "../../core/plan";
import { navigate } from "../router";
import { openGuide } from "../guide";
import { AccountPanel } from "../components/AccountPanel";
import { DeleteAllData } from "../components/DeleteAllData";
import { CHESSCOM_NOTE, HELP_URL, IMPRINT_URL, PRIVACY_URL, TERMS_URL } from "../notices";
import { PrivacyLink } from "../components/PrivacyLink";
import { problemLink } from "../components/FehlerFenster";
import { native } from "../../core/native";
import { Lizenzen } from "../components/Lizenzen";
import { pushProgress } from "../../core/sync";

const TYPES: CardType[] = ["trap_punish", "key_move", "motif", "line", "trap_avoid", "my_mistake"];
const pct = (v: number) => `${Math.round(v * 100)} %`;
const mb = (b?: number) => (b === undefined ? "–" : `${(b / 1_048_576).toFixed(1)} MB`);

export function SettingsScreen() {
  const [s, setS] = useState<Settings | null>(null);
  const [storage, setStorage] = useState<{ persisted: boolean; usage?: number } | null>(null);
  const [report, setReport] = useState<string | null>(null);
  useEffect(() => { loadSettings().then(setS); storageStatus().then(setStorage); }, []);
  if (!s) return <main class="screen" />;

  const update = (patch: Partial<Settings>) => {
    const next = { ...s, ...patch };
    setS(next);
    const saved = saveSettings(next);
    if (patch.adaptive === false) void saved.then(clearPracticeLog).catch(() => undefined);
    else void saved;
    pushProgress();
    if ("sound" in patch) setSoundEnabled(next.sound);
    if ("sound" in patch || "gambiVoice" in patch) setVoiceEnabled(next.sound, next.gambiVoice);
    if ("vibration" in patch) setVibrationEnabled(next.vibration);
  };
  const toggleType = (t: CardType, on: boolean) => update({ types: on ? [...new Set([...s.types, t])] : s.types.filter(x => x !== t) });
  const onFile = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const r = await restoreFromFile(file);
      setReport(`Sicherung geladen: ${r.states} Lernstände, ${r.mistakes} eigene Karten.`);
      setS(await loadSettings());
    } catch (err) {
      toast((err as Error).message);
    }
  };

  return (
    <main class="screen stack settings">
      <header class="row">
        <button type="button" class="icon-btn" aria-label="Zurück" onClick={() => navigate("home")}><ChevronLeft /></button>
        <h1 class="title-lg">Einstellungen</h1>
      </header>
      <AccountPanel />

      <section class="stack stack--sm" data-guide="set-lernplan">
        <h2 class="section-title">Das Wichtigste</h2>
        <div class="panel settings-group">
          <div class="setting setting--column">
            <span class="setting__label">Zeit pro Tag</span>
            <div class="row" role="group" aria-label="Zeit pro Tag">
              {MINUTE_CHOICES.map(minutes => <Button key={minutes} size="sm" variant={minutesOf(s) === minutes ? "primary" : "secondary"}
                aria-pressed={minutesOf(s) === minutes} onClick={() => update(planFor(minutes))}>{minutes} Min.</Button>)}
            </div>
          </div>
          <Stepper label="Zugtempo" wide value={s.moveSpeed} min={1} max={MOVE_SPEEDS.length} format={v => MOVE_SPEEDS[v - 1].label} onChange={v => update({ moveSpeed: v })} />
          <Switch label="Klang" checked={s.sound} onChange={v => update({ sound: v })} />
          <Switch label="Gambi spricht" hint="Gambi lobt und erklärt mit Stimme." checked={s.gambiVoice} onChange={v => update({ gambiVoice: v })} />
          <ErinnerungEinstellung />
        </div>
      </section>

      <section class="stack stack--sm" data-guide="set-hilfe">
        <h2 class="section-title">Hilfe & Kontakt</h2>
        <div class="panel settings-group liste">
          <button type="button" class="liste__zeile" onClick={openGuide}><Compass aria-hidden="true" /> Anleitung ansehen</button>
          <a class="liste__zeile" href={HELP_URL} target="_blank" rel="noopener"><LifeBuoy aria-hidden="true" /> Hilfe und Kontakt <ExternalLink aria-hidden="true" class="btn__ext" /></a>
          <a class="liste__zeile" href={problemLink()}><Bug aria-hidden="true" /> Problem melden</a>
          <a class="liste__zeile" href={PRIVACY_URL} target="_blank" rel="noopener"><ShieldCheck aria-hidden="true" /> Datenschutz <ExternalLink aria-hidden="true" class="btn__ext" /></a>
          <a class="liste__zeile" href={TERMS_URL} target="_blank" rel="noopener"><FileText aria-hidden="true" /> Nutzungsbedingungen <ExternalLink aria-hidden="true" class="btn__ext" /></a>
          <a class="liste__zeile" href={IMPRINT_URL} target="_blank" rel="noopener"><Info aria-hidden="true" /> Impressum <ExternalLink aria-hidden="true" class="btn__ext" /></a>
        </div>
        <p class="faint">„Problem melden“ öffnet eine E-Mail mit App-Version und letzter Fehlermeldung. Du siehst alles vor dem Senden.</p>
      </section>

      <details class="settings-mehr">
        <summary>Mehr Einstellungen</summary>
        <div class="stack">
      <section class="stack stack--sm" data-guide="set-training">
        <h2 class="section-title">Training</h2>
        <div class="panel settings-group">
          <Stepper label="Tagesziel" value={s.dailyGoal} min={LIMITS.dailyGoal[0]} max={LIMITS.dailyGoal[1]} step={5} format={v => `${v} Karten`} onChange={v => update({ dailyGoal: v })} />
          <Stepper label="Neue Karten pro Tag" hint="Weniger, wenn viele Wiederholungen anstehen." value={s.newPerDay} min={LIMITS.newPerDay[0]} max={LIMITS.newPerDay[1]} onChange={v => update({ newPerDay: v })} />
          <Switch label="Training an mich anpassen" hint="Tempo, Hilfen und Blitze passen sich an." checked={s.adaptive}
            onChange={v => update({ adaptive: v })} />
          <Stepper label="Trickaufgaben" hint="Hier klappt der gewohnte Zug nicht. Anteil deiner Karten." value={s.failRatio} min={LIMITS.failRatio[0]} max={LIMITS.failRatio[1]} step={0.05} format={pct} onChange={v => update({ failRatio: v })} />
          <Switch label="Zeitmodus" hint="Zu langsam gelöst zählt als „schwer“." checked={s.timeMode} onChange={v => update({ timeMode: v })} />
          {s.timeMode && <Stepper label="Zeit pro Karte" value={s.timeLimitSec} min={LIMITS.timeLimitSec[0]} max={LIMITS.timeLimitSec[1]} step={5} format={v => `${v} s`} onChange={v => update({ timeLimitSec: v })} />}
          {canVibrate() && <Switch label="Vibration" checked={s.vibration} onChange={v => update({ vibration: v })} />}
          <Switch label="Bewertungsbalken" hint="Zeigt, wie die Stellung steht, und beim freien Ziehen die drei besten Linien." checked={s.evalBar} onChange={v => update({ evalBar: v })} />
          <Switch label="Anfänger-Modus (Begriffe erklären)" checked={s.experience === "beginner"}
            onChange={v => update({ experience: v ? "beginner" : "known" })} />
          <div class="setting">
            <span class="setting__label">Grundlagen<small class="faint">Die wichtigsten Schachideen in kurzen Lektionen.</small></span>
            <Button variant="secondary" size="sm" aria-label="Grundlagen ansehen" onClick={() => navigate("basics")}>Ansehen</Button>
          </div>
        </div>
      </section>

      <section class="stack stack--sm" data-guide="set-typen">
        <h2 class="section-title">Kartentypen</h2>
        <div class="panel settings-group">
          {TYPES.map(t => <Switch label={TYPE_LABEL[t]} checked={s.types.includes(t)} onChange={v => toggleType(t, v)} />)}
        </div>
      </section>

      <section class="stack stack--sm" data-guide="set-chesscom">
        <h2 class="section-title">chess.com</h2>
        <div class="panel settings-group">
          <div class="field setting setting--column">
            <label for="cc-name">chess.com-Name</label>
            <input id="cc-name" class="input" autocomplete="off" autocapitalize="off" spellcheck={false} value={s.chesscomUser} aria-describedby="cc-name-note"
              placeholder="Name bei chess.com" onChange={e => update({ chesscomUser: (e.target as HTMLInputElement).value.trim().toLowerCase() })} />
            <p class="faint" id="cc-name-note">{CHESSCOM_NOTE} <PrivacyLink /></p>
          </div>
          <Stepper label="Partien laden" value={s.gameCount} min={LIMITS.gameCount[0]} max={LIMITS.gameCount[1]} step={10} onChange={v => update({ gameCount: v })} />
          <Switch label="Bullet ausschließen" checked={s.excludeBullet} onChange={v => update({ excludeBullet: v })} />
        </div>
      </section>

      <section class="stack stack--sm" data-guide="set-daten">
        <h2 class="section-title">Daten</h2>
        <div class="panel stack">
          <div class="row storage">
            <HardDrive aria-hidden="true" />
            <div class="grow">
              <strong>{!dbAvailable.value ? "Speicher nicht verfügbar" : storage?.persisted ? "Dauerhaft gespeichert" : native() ? "Auf diesem iPhone gespeichert" : "Browser darf Daten löschen"}</strong>
              <p class="faint">{!dbAvailable.value ? native() ? "Fortschritt wird gerade nicht gespeichert (Speicher voll?)." : "Fortschritt wird gerade nicht gespeichert (privates Surfen?)." : storage?.persisted ? `Belegt: ${mb(storage.usage)}` : native() ? "Neues iPhone? Vorher eine Sicherung speichern." : "Öffne die App über den Home-Bildschirm und sichere regelmäßig."}</p>
            </div>
          </div>
          <Button icon={<Download />} block onClick={() => downloadBackup().catch(e => toast((e as Error).message))}>{SICHERN_LABEL()}</Button>
          <p class="faint">Gib die Datei nicht weiter: Sie enthält den Schlüssel zu deinem Ranglisten-Namen.</p>
          <label class="btn btn--secondary btn--block file-btn">
            <Upload aria-hidden="true" /> Sicherung laden
            <input type="file" accept="application/json,.json" aria-label="Sicherung laden" onChange={onFile} />
          </label>
          {report && <p class="chip chip--mint">{report}</p>}
          <DeleteAllData />
        </div>
      </section>
        </div>
      </details>

      <section class="stack stack--sm faint about">
        <p>Zugzy, Version {__APP_VERSION__}</p>
        <p>Daten: Lichess-Eröffnungsliste und -Puzzles (CC0), Engine: Stockfish (GPL-3.0). chess.com ist eine Marke von Chess.com, LLC. Zugzy ist nicht mit chess.com verbunden. <Lizenzen /></p>
      </section>
    </main>
  );
}
