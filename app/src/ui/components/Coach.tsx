import { Gambi, type Mood } from "./Gambi";
import { useEffect, useState } from "preact/hooks";
import { GLOSSARY, splitGlossary } from "../../core/glossary";

export type { Mood } from "./Gambi";

export const PHRASES: Record<Mood, string[]> = {
  happy: ["Stark.", "Genau so.", "Sauber gespielt.", "Das sitzt.", "Wie ein Großmeister."],
  neutral: ["Was ist hier der beste Plan?", "Schau genau hin.", "Du bist dran.", "Finde die Kombination."],
  warn: ["Fast – schau, was jetzt droht.", "Nicht ganz. Der Gegner hat eine Antwort.", "Vorsicht, das geht schief.", "Knapp daneben."],
  cheer: ["Volltreffer.", "Läuft bei dir.", "Schön gespielt."],
  think: ["Hmm … was droht hier?", "Denk an den Plan.", "Welche Figur steht ungeschützt?"],
};

export function pickPhrase(mood: Mood, rnd: () => number = Math.random): string {
  const list = PHRASES[mood];
  return list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
}

export function Coach({ mood, text, glossary = false, size = 56 }: { mood: Mood; text: string; glossary?: boolean; size?: number }) {
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  useEffect(() => setOpenTerm(null), [text]);
  const explanation = GLOSSARY.find(entry => entry.term === openTerm);
  return (
    <div class={`coach coach--${mood}`} role="status" aria-live="polite">
      <div class="coach__avatar"><Gambi mood={mood} size={size} /></div>
      <div>
        <div class="coach__bubble" key={text}>{glossary ? splitGlossary(text).map(part => typeof part === "string" ? part : (
          <button type="button" class="term" aria-expanded={openTerm === part.term} onClick={() => setOpenTerm(openTerm === part.term ? null : part.term)}>{part.word}</button>
        )) : text}</div>
        {glossary && explanation && <p class="term-help">{explanation.term}: {explanation.text}</p>}
      </div>
    </div>
  );
}
