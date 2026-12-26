import { runMigrationOnce } from "../core/migrate";
import { loadSettings } from "../core/settings";
import { requestPersist } from "../data/db";
import { activateEntry, fetchIndex } from "../data/packs";
import type { PackIndexEntry } from "../core/types";
import { toast } from "./components/Feedback";
import { startAccount } from "./login";

/** Karten der übernommenen Eröffnungen nachladen, ohne den Start aufzuhalten. */
async function downloadInBackground(slugs: string[], catalog: PackIndexEntry[]): Promise<void> {
  for (const slug of slugs) {
    const hash = catalog.find(e => e.slug === slug)?.hash;
    if (hash) await activateEntry(slug, hash).catch(() => undefined);
  }
}

/** Beim Start: Speicher dauerhaft anfragen, alten Lernstand einmalig übernehmen. */
export async function startup(): Promise<void> {
  void requestPersist();
  startAccount();
  try {
    let catalog: PackIndexEntry[] = [];
    if (await runMigrationOnce(async () => (catalog = (await fetchIndex()).entries))) {
      toast("Dein bisheriger Lernstand wurde übernommen.", 5000);
      void downloadInBackground((await loadSettings()).entries, catalog);
    }
  } catch {
    /* Übernahme darf den Start nie verhindern */
  }
}
