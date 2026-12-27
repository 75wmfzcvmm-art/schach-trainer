/** Läuft die Web-App schon vom Home-Bildschirm? Dann braucht niemand den Hinweis, sie dort abzulegen. */
export const isStandalone = (): boolean =>
  !!window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
