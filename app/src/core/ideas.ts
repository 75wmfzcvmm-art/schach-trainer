/** Pläne und Ideen je Eröffnung und Variante: Warum stehen die Figuren dort? */
export interface OpeningIdeas { plan: string; variations: Record<string, string> }
export interface Idea { plan: string; variation?: string }

/** Kürzere Namen derselben Variante: „A: B, C“ → „A: B“ → „A“. */
export function shorterNames(name: string): string[] {
  const names = [name];
  let rest = name;
  while (rest.includes(",")) { rest = rest.slice(0, rest.lastIndexOf(",")).trim(); names.push(rest); }
  if (rest.includes(":")) names.push(rest.slice(0, rest.indexOf(":")).trim());
  return names;
}

export function ideaFor(data: Record<string, OpeningIdeas>, entry: string, variation: string): Idea | undefined {
  const opening = data[entry];
  if (!opening) return undefined;
  const text = shorterNames(variation).map(n => opening.variations[n]).find(Boolean);
  return text ? { plan: opening.plan, variation: text } : { plan: opening.plan };
}
