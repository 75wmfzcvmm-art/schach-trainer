/** „Problem melden“ (Rechts-Todo 15A): vorausgefüllte E-Mail ohne Tracking, nur Version, Ansicht und letzte Fehlermeldung. */
export const SUPPORT_MAIL = "support@zugzy.app";

let lastError: string | null = null;

/** Letzte Fehlermeldung merken (nur der Text, gekürzt, nur im Speicher dieser Sitzung). */
export function recordError(message: unknown): void {
  const text = message instanceof Error ? message.message : String(message ?? "");
  if (text.trim()) lastError = text.trim().slice(0, 200);
}

export function getLastError(): string | null {
  return lastError;
}

export function problemMailto(info: { version: string; standalone: boolean; lastError?: string | null }): string {
  const lines = [
    "Beschreib kurz, was passiert ist und was du erwartet hast:",
    "",
    "",
    "",
    "---",
    `Zugzy-Version: ${info.version}`,
    `Geöffnet als: ${info.standalone ? "App vom Home-Bildschirm" : "Webseite im Browser"}`,
    ...(info.lastError ? [`Letzte Fehlermeldung: ${info.lastError}`] : []),
  ];
  return `mailto:${SUPPORT_MAIL}?subject=${encodeURIComponent(`Zugzy ${info.version}: Problem`)}&body=${encodeURIComponent(lines.join("\n"))}`;
}
