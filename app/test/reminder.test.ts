import { describe, expect, it } from 'vitest'
import { REMINDER_META, firstReminder, isValidTime, reminderIcs } from '../src/core/reminder'

describe('reminder', () => {
  it('exportiert den Meta-Schlüssel', () => {
    expect(REMINDER_META).toBe('erinnerung')
  })

  it('prüft gültige und ungültige Uhrzeiten', () => {
    expect(isValidTime('00:00')).toBe(true)
    expect(isValidTime('19:00')).toBe(true)
    expect(isValidTime('23:59')).toBe(true)
    expect(isValidTime('24:00')).toBe(false)
    expect(isValidTime('25:00')).toBe(false)
    expect(isValidTime('9:00')).toBe(false)
    expect(isValidTime('12:60')).toBe(false)
    expect(isValidTime('ab:cd')).toBe(false)
  })

  it('wählt heute, wenn die Uhrzeit noch voraus ist', () => {
    const now = new Date(2026, 11, 22, 18, 0)
    const d = firstReminder('19:00', now)
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(11)
    expect(d.getDate()).toBe(22)
    expect(d.getHours()).toBe(19)
    expect(d.getMinutes()).toBe(0)
  })

  it('wählt morgen, wenn die Uhrzeit schon vorbei ist', () => {
    const now = new Date(2026, 11, 22, 18, 0)
    const d = firstReminder('17:00', now)
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(11)
    expect(d.getDate()).toBe(23)
    expect(d.getHours()).toBe(17)
    expect(d.getMinutes()).toBe(0)
  })

  it('erzeugt eine iCalendar-Erinnerung', () => {
    const now = new Date(2026, 11, 22, 18, 0)
    const ics = reminderIcs({ time: '19:00', now, url: 'https://zugzy.app/' })
    expect(ics).toContain('RRULE:FREQ=DAILY')
    expect(ics).toContain('DTSTART:20261222T190000')
    expect(ics).toContain('BEGIN:VCALENDAR\r\n')
    expect(ics).toContain('\r\n')
    expect(ics).not.toMatch(/(?<!\r)\n/)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })

  it('stempelt in Weltzeit, egal in welcher Zeitzone der Test läuft', () => {
    const now = new Date(Date.UTC(2026, 11, 22, 17, 0))
    const ics = reminderIcs({ time: '19:00', now, url: 'https://zugzy.app/' })
    expect(ics).toContain('DTSTAMP:20261222T170000Z')
  })

  it('wirft bei ungültiger Uhrzeit', () => {
    const now = new Date(2026, 11, 22, 18, 0)
    expect(() => reminderIcs({ time: '25:00', now, url: 'https://zugzy.app/' })).toThrow(
      'Ungültige Uhrzeit',
    )
  })
})
