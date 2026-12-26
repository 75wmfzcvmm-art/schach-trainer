import { TriangleAlert } from "lucide-preact";
import { native } from "../../core/native";
import { dbAvailable } from "../../data/db";

/** Hinweis, wenn der Browser nicht speichern lässt (privates Surfen, Speicher voll). */
export function StorageNotice() {
  if (dbAvailable.value) return null;
  return (
    <div class="storage-notice" role="alert">
      <TriangleAlert aria-hidden="true" />
      <span>Speichern klappt gerade nicht. {native() ? "Ist der Speicher voll?" : "Privates Surfen aus? Speicher voll?"}</span>
    </div>
  );
}
