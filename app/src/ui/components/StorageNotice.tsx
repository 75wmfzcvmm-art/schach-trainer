import { TriangleAlert } from "lucide-preact";
import { dbAvailable } from "../../data/db";

/** Hinweis, wenn der Browser nicht speichern lässt (privates Surfen, Speicher voll). */
export function StorageNotice() {
  if (dbAvailable.value) return null;
  return (
    <div class="storage-notice" role="alert">
      <TriangleAlert aria-hidden="true" />
      <span>Speichern gerade nicht möglich – dein Fortschritt geht beim Schließen verloren. Privates Surfen aus? Speicher voll?</span>
    </div>
  );
}
