/** „Alle meine Daten löschen“ mit Bestätigung und dem Angebot, vorher zu sichern (Rechts-Todo 8). */
import { accountsEnabled } from "../../core/account";
import { Download, Trash2 } from "lucide-preact";
import { useState } from "preact/hooks";
import { wipeAllData } from "../../core/wipe";
import { downloadBackup, SICHERN_LABEL } from "../backupActions";
import { Button } from "./Button";
import { Sheet, toast } from "./Feedback";

export interface DeleteAllDataProps {
  wipe?: () => Promise<void>;
  /** Nach dem Löschen frisch starten (Fragebogen). */
  restart?: () => void;
}

const restartApp = () => location.replace(import.meta.env.BASE_URL);

export function DeleteAllData({ wipe = wipeAllData, restart = restartApp }: DeleteAllDataProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => { setOpen(false); setError(null); };
  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await wipe();
      restart();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <>
      <Button variant="ghost" icon={<Trash2 />} block onClick={() => setOpen(true)}>Alle meine Daten löschen</Button>
      <Sheet open={open} onClose={close} title="Alle Daten löschen?">
        <div class="stack">
          <p>Weg sind dann: Lernstand, eigene Karten, Einstellungen und dein Ranglisten-Name{accountsEnabled() ? " mit Konto" : ""}.</p>
          <p class="faint">Das geht nicht rückgängig. Nur mit einer Sicherung kannst du später weitermachen.</p>
          <Button icon={<Download />} block disabled={busy} onClick={() => downloadBackup().catch(e => toast((e as Error).message))}>Vorher {SICHERN_LABEL()}</Button>
          {error && <p class="lb-error" role="alert">{error}</p>}
          <Button variant="danger" block disabled={busy} onClick={() => void confirm()}>{busy ? "Wird gelöscht …" : "Endgültig löschen"}</Button>
          <Button variant="ghost" block disabled={busy} onClick={close}>Abbrechen</Button>
        </div>
      </Sheet>
    </>
  );
}
