/** Eröffnungsbuch aus openings.json (Lichess-Liste, CC0): Buchstellungen und Namen. */
export interface Book { book: Set<string>; names: Map<string, string> }
let cached: Promise<Book> | null = null;

export function loadBook(): Promise<Book> {
  cached ??= fetch(`${import.meta.env.BASE_URL}openings.json`).then(r => r.json()).then((list: { name: string; epd: string; uci: string }[]) => {
    const names = new Map<string, string>();
    for (const o of [...list].sort((a, b) => b.uci.length - a.uci.length)) names.set(o.epd, o.name);
    return { book: new Set(list.map(o => o.epd)), names };
  }).catch(e => { cached = null; throw e; });
  return cached;
}
