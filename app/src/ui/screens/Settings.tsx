import { Download, HardDrive, Upload } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { setSoundEnabled } from "../../core/audio";
import { canVibrate, setVibrationEnabled } from "../../core/haptics";
import { setVoiceEnabled } from "../../core/voice";
import { MOVE_SPEEDS } from "../../core/speed";
import { LIMITS } from "../../core/config";
import { TYPE_LABEL } from "../../core/labels";
import { loadSettings, saveSettings, type Settings } from "../../core/settings";
import type { CardType } from "../../core/types";
import { dbAvailable, storageStatus } from "../../data/db";
import { downloadBackup, restoreFromFile } from "../backupActions";
import { Button } from "../components/Button";
import { Stepper, Switch } from "../components/Controls";
import { toast } from "../components/Feedback";
import { NamePicker } from "../components/Leaderboard";
import { errorText, getPlayer, leaderboardEnabled, removeMe, type Player } from "../../core/leaderboard";
import { MINUTE_CHOICES, minutesOf, planFor } from "../../core/plan";
import { navigate } from "../router";

const TYPES: CardType[] = ["trap_punish", "key_move", "motif", "line", "trap_avoid", "my_mistake"];
const pct = (v: number) => `${Math.round(v * 100)} %`;
const mb = (b?: number) => (b === undefined ? "–" : `${(b / 1_048_576).toFixed(1)} MB`);

export function SettingsScreen() {
  const [s, setS] = useState<Settings | null>(null);
  const [storage, setStorage] = useState<{ persisted: boolean; usage?: number } | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [renaming, setRenaming] = useState(false);
  useEffect(() => { if (leaderboardEnabled()) void getPlayer().then(p => setPlayer(p ?? null)); }, []);
  useEffect(() => { loadSettings().then(setS); storageStatus().then(setStorage); }, []);
  if (!s) return <main class="screen" />;

  const update = (patch: Partial<Settings>) => {
    const next = { ...s, ...patch };
    setS(next);
    void saveSettings(next);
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
      <h1 class="title-xl">Einstellungen</h1>

      <section class="stack stack--sm">
        <h2 class="eyebrow">Lernplan</h2>
        <div class="panel settings-group">
          <div class="setting setting--column">
            <span class="setting__label">Zeit pro Tag</span>
            <div class="row" role="group" aria-label="Zeit pro Tag">
              {MINUTE_CHOICES.map(minutes => <Button key={minutes} size="sm" variant={minutesOf(s) === minutes ? "primary" : "secondary"}
                aria-pressed={minutesOf(s) === minutes} onClick={() => update(planFor(minutes))}>{minutes} Min.</Button>)}
            </div>
          </div>
          <Switch label="Anfänger-Modus (Begriffe erklären)" checked={s.experience === "beginner"}
            onChange={v => update({ experience: v ? "beginner" : "known" })} />
          <Stepper label="Spielstärke" hint="Puzzles und neue Varianten richten sich danach. Steigt von selbst, wenn du gut löst." value={s.strength} min={600} max={2400} step={100} onChange={v => update({ strength: v })} />
          <Button variant="secondary" block onClick={() => navigate("basics")}>Grundlagen ansehen</Button>
        </div>
      </section>

      <section class="stack stack--sm">
        <h2 class="eyebrow">Training</h2>
        <div class="panel settings-group">
          <Stepper label="Tagesziel" value={s.dailyGoal} min={LIMITS.dailyGoal[0]} max={LIMITS.dailyGoal[1]} step={5} format={v => `${v} Karten`} onChange={v => update({ dailyGoal: v })} />
          <Stepper label="Neue Karten pro Tag" value={s.newPerDay} min={LIMITS.newPerDay[0]} max={LIMITS.newPerDay[1]} onChange={v => update({ newPerDay: v })} />
          <Stepper label="Anteil „geht nicht“" hint="Ähnliche Stellungen, in denen der gewohnte Zug nicht klappt." value={s.failRatio} min={LIMITS.failRatio[0]} max={LIMITS.failRatio[1]} step={0.05} format={pct} onChange={v => update({ failRatio: v })} />
          <Switch label="Zeitmodus" hint="Zu langsam gelöst zählt als „schwer“." checked={s.timeMode} onChange={v => update({ timeMode: v })} />
          {s.timeMode && <Stepper label="Zeit pro Karte" value={s.timeLimitSec} min={LIMITS.timeLimitSec[0]} max={LIMITS.timeLimitSec[1]} step={5} format={v => `${v} s`} onChange={v => update({ timeLimitSec: v })} />}
          <Stepper label="Zugtempo" wide value={s.moveSpeed} min={1} max={MOVE_SPEEDS.length} format={v => MOVE_SPEEDS[v - 1].label} onChange={v => update({ moveSpeed: v })} />
          <Switch label="Klang" checked={s.sound} onChange={v => update({ sound: v })} />
          {canVibrate() && <Switch label="Vibration" checked={s.vibration} onChange={v => update({ vibration: v })} />}
          <Switch label="Gambi spricht" hint="Gambi lobt und erklärt mit Stimme." checked={s.gambiVoice} onChange={v => update({ gambiVoice: v })} />
          <Switch label="Bewertungsbalken" hint="Zeigt neben dem Brett, wie die Stellung steht." checked={s.evalBar} onChange={v => update({ evalBar: v })} />
        </div>
      </section>

      <section class="stack stack--sm">
        <h2 class="eyebrow">Kartentypen</h2>
        <div class="panel settings-group">
          {TYPES.map(t => <Switch label={TYPE_LABEL[t]} checked={s.types.includes(t)} onChange={v => toggleType(t, v)} />)}
        </div>
      </section>

      <section class="stack stack--sm">
        <h2 class="eyebrow">chess.com</h2>
        <div class="panel settings-group">
          <div class="field setting setting--column">
            <label for="cc-name">chess.com-Name</label>
            <input id="cc-name" class="input" autocomplete="off" autocapitalize="off" spellcheck={false} value={s.chesscomUser}
              placeholder="z. B. magnuscarlsen" onChange={e => update({ chesscomUser: (e.target as HTMLInputElement).value.trim().toLowerCase() })} />
          </div>
          <Stepper label="Partien laden" value={s.gameCount} min={LIMITS.gameCount[0]} max={LIMITS.gameCount[1]} step={10} onChange={v => update({ gameCount: v })} />
          <Switch label="Bullet ausschließen" checked={s.excludeBullet} onChange={v => update({ excludeBullet: v })} />
        </div>
      </section>

      <section class="stack stack--sm">
        <h2 class="eyebrow">Daten</h2>
        <div class="panel stack">
          <div class="row storage">
            <HardDrive aria-hidden="true" />
            <div class="grow">
              <strong>{!dbAvailable.value ? "Speicher nicht verfügbar" : storage?.persisted ? "Dauerhaft gespeichert" : "Browser darf Daten löschen"}</strong>
              <p class="faint">{!dbAvailable.value ? "Fortschritt wird gerade nicht gespeichert (privates Surfen?)." : storage?.persisted ? `Belegt: ${mb(storage.usage)}` : "Öffne die App über den Home-Bildschirm und sichere regelmäßig."}</p>
            </div>
          </div>
          <Button icon={<Download />} block onClick={() => downloadBackup().catch(e => toast((e as Error).message))}>Sicherung herunterladen</Button>
          <label class="btn btn--secondary btn--block file-btn">
            <Upload aria-hidden="true" /> Sicherung laden
            <input type="file" accept="application/json,.json" aria-label="Sicherung laden" onChange={onFile} />
          </label>
          {report && <p class="chip chip--mint">{report}</p>}
        </div>
      </section>

      {leaderboardEnabled() && player && (
        <section class="stack stack--sm">
          <h2 class="eyebrow">Rangliste</h2>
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
        </section>
      )}

      <section class="stack stack--sm faint about">
        <p>Muster-Trainer · Version {__APP_VERSION__}</p>
        <p>Daten: Lichess-Eröffnungsliste und -Puzzles (CC0), Engine: Stockfish (GPL-3.0). <a href={`${import.meta.env.BASE_URL}LICENSES.txt`}>Lizenzen</a></p>
      </section>
    </main>
  );
}
