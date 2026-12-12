/** Partie-Links stammen von chess.com oder aus einer importierten Sicherung: nur https-Links zu bekannten Schachseiten zeigen. */
const GAME_HOSTS = ["chess.com", "lichess.org"];

export function safeGameUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    const known = GAME_HOSTS.some(h => host === h || host.endsWith(`.${h}`));
    return u.protocol === "https:" && known ? u.href : undefined;
  } catch {
    return undefined;
  }
}
