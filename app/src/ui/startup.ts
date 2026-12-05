import { runMigrationOnce } from "../core/migrate";
import { loadSettings } from "../core/settings";
import { requestPersist } from "../data/db";
import { activateEntry, fetchIndex } from "../data/packs";
import { toast } from "./components/Feedback";

/** Beim Start: Speicher dauerhaft anfragen, alten Lernstand einmalig übernehmen. */
export async function startup(): Promise<void> {
  void requestPersist();
  try {
    if (await runMigrationOnce(async () => (await fetchIndex()).entries)) {
      toast("Dein bisheriger Lernstand wurde übernommen.", 4000);
      for (const slug of (await loadSettings()).entries) await activateEntry(slug).catch(() => undefined);
    }
  } catch {
    /* Übernahme darf den Start nie verhindern */
  }
}
