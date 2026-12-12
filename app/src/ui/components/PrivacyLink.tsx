import { PRIVACY_URL } from "../notices";

/** Kurzer Link zur Datenschutzerklärung, für die Hinweise an Eingabefeldern. */
export function PrivacyLink() {
  return <a href={PRIVACY_URL} target="_blank" rel="noopener">Mehr zum Datenschutz</a>;
}
