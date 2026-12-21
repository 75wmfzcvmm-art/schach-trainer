export function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="flame-g" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#ff7a2f" />
          <stop offset="1" stop-color="#ffd166" />
        </linearGradient>
      </defs>
      <path fill="url(#flame-g)" d="M12 2.2c.7 3.3 3.7 5.2 5.7 8.3 2.4 3.7 1.2 9.1-3.5 10.8-1 .4-2.1.5-3.2.4-4.3-.3-7.1-3.7-6.7-7.9.2-2.3 1.3-3.9 2.7-5.3.2 1.6.9 2.9 2.2 3.7-.5-3.7.6-7.1 2.8-10z" />
      <path fill="#fff3c4" opacity=".85" d="M12.3 12.6c1.4 1.5 2.6 2.7 2.4 4.7-.2 1.6-1.5 2.7-3.1 2.7-1.8 0-3.1-1.4-2.9-3.2.1-.9.6-1.6 1.2-2.2.2.8.7 1.3 1.3 1.6-.1-1.3.3-2.5 1.1-3.6z" />
    </svg>
  );
}

/** Die Flamme wächst mit der Serie: +1 % je Tag, höchstens +30 % (ab 30 Tagen). */
export const flammenGroesse = (days: number) => 1 + Math.min(days, 30) / 100;

/** `decorative`: der Umschlag trägt den Namen (z. B. Startseite), die Flamme selbst bleibt unbeschriftet. */
export function StreakFlame({ days, badge, decorative }: { days: number; badge?: number; decorative?: boolean }) {
  return (
    <span class={`streak ${days ? "" : "streak--off"}`} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : `Serie: ${days} Tage`} aria-hidden={decorative || undefined}>
      <span class="streak__flamme" style={{ "--wuchs": String(flammenGroesse(days)) } as Record<string, string>}>
        <FlameIcon />
        {badge !== undefined && badge > 0 && <span class="streak__schutz num" aria-hidden="true">{badge}</span>}
      </span>
      <span class="num" aria-hidden="true">{days}</span>
    </span>
  );
}
