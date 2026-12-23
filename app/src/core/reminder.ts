/** Schlüssel für die Erinnerungs-Einstellung in der Meta-Ablage. */
export const REMINDER_META = 'erinnerung'

/** Gespeicherte Erinnerung: Uhrzeit (HH:MM) und Zeitpunkt des Setzens (ISO). */
export interface ReminderSetting {
  time: string
  at: string
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

/** Prüft, ob eine Uhrzeit im Format HH:MM gültig ist. */
export function isValidTime(t: string): boolean {
  return TIME_RE.test(t)
}

/** Nächster lokaler Termin zur Uhrzeit: heute, falls noch voraus, sonst morgen. */
export function firstReminder(time: string, now: Date): Date {
  const [h, m] = time.split(':').map(Number)
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0)
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1)
  return d
}

/** Maskiert Textwerte nach RFC 5545 (Backslash, Komma, Semikolon, Zeilenumbrüche). */
function escapeText(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

/** Ziffern mit führender Null auf zwei Stellen auffüllen. */
function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** Formatiert einen Zeitpunkt als UTC-Zeitstempel YYYYMMDDTHHMMSSZ. */
function utcStamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  )
}

/** Formatiert einen lokalen Termin als schwebende Zeit YYYYMMDDTHHMM00 (ohne Z). */
function localStamp(d: Date): string {
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `T${pad(d.getHours())}${pad(d.getMinutes())}00`
  )
}

/** Erzeugt eine tägliche iCalendar-Erinnerung mit CRLF-Zeilenenden. */
export function reminderIcs(opts: { time: string; now: Date; url: string }): string {
  if (!isValidTime(opts.time)) throw new Error('Ungültige Uhrzeit')
  const start = firstReminder(opts.time, opts.now)
  const summary = escapeText('Zugzy – kurz trainieren')
  const description = escapeText('Ein paar Karten mit Gambi. Dauert nur ein paar Minuten.')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Zugzy//Erinnerung//DE',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:zugzy-erinnerung@zugzy.app',
    `DTSTAMP:${utcStamp(opts.now)}`,
    `DTSTART:${localStamp(start)}`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `URL:${opts.url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:PT0M',
    `DESCRIPTION:${summary}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.join('\r\n') + '\r\n'
}
