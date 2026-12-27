import { Chess } from "chess.js";
import { Check, ChevronLeft } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import { LESSONS, loadLessonsDone, markLessonDone, type Lesson } from "../../core/lessons";
import { Board, type BoardProps } from "../components/Board";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { lessonParam, navigate } from "../router";

export interface BasicsViewProps { done: string[]; start?: string; onDone(id: string): void; onBack(): void }

function legalDests(fen: string): Map<string, string[]> {
  const chess = new Chess(fen);
  const dests = new Map<string, string[]>();
  for (const move of chess.moves({ verbose: true })) {
    const destinations = move.flags.includes("k") ? [move.to, "h1"]
      : move.flags.includes("q") ? [move.to, "a1"] : [move.to];
    dests.set(move.from, [...(dests.get(move.from) ?? []), ...destinations]);
  }
  return dests;
}

function uci(from: string, to: string): string {
  if (from === "e1" && to === "h1") return "e1g1";
  if (from === "e1" && to === "a1") return "e1c1";
  return `${from}${to}`;
}

function LessonFlow({ lesson, onDone, onNext }: { lesson: Lesson; onDone(id: string): void; onNext(id: string): void }) {
  const [slide, setSlide] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ mood: "warn" | "happy"; text: string } | null>(null);
  const [solved, setSolved] = useState(false);
  const task = slide >= lesson.slides.length;
  const activeSlide = lesson.slides[slide];
  const fen = task ? lesson.task.fen : activeSlide.fen;
  const arrows: BoardProps["arrows"] = task
    ? mistakes >= 3 && !solved ? [{ from: lesson.task.solution.slice(0, 2), to: lesson.task.solution.slice(2, 4), color: "green" }] : []
    : activeSlide.arrows?.map(a => ({ ...a, color: "green" }));

  const onMove = (from: string, to: string) => {
    if (!task || solved) return;
    const move = uci(from, to);
    if (lesson.task.accept.includes(move)) {
      setSolved(true);
      setFeedback({ mood: "happy", text: lesson.task.success });
      onDone(lesson.id);
      return;
    }
    const count = mistakes + 1;
    setMistakes(count);
    setFeedback({ mood: "warn", text: count >= 3 ? "So geht es: zieh den markierten Zug." : lesson.task.wrong[move] ?? lesson.task.wrongDefault });
  };

  return <section class="stack basics-flow">
    <div class="row row--between"><span class="section-title">{lesson.title}</span><span class="faint">{task ? "Aufgabe" : `${slide + 1} von ${lesson.slides.length}`}</span></div>
    <div class="brett-voll"><Board fen={fen} orientation="white" movable={task && !solved ? { color: "white", dests: legalDests(fen) } : null}
      onMove={onMove} arrows={arrows} focus={task ? [] : activeSlide.squares} viewOnly={!task} /></div>
    <div class="stack stack--sm">
      <h2 class="title-md">{task ? "Jetzt du" : activeSlide.title}</h2>
      <p>{task ? lesson.task.prompt : activeSlide.text}</p>
    </div>
    {feedback && <Coach mood={feedback.mood} text={feedback.text} />}
    {!task && <Button variant="primary" block onClick={() => setSlide(slide + 1)}>Weiter</Button>}
    {solved && <div class="stack stack--sm">
      {LESSONS[LESSONS.findIndex(l => l.id === lesson.id) + 1] && <Button variant="success" block onClick={() => onNext(LESSONS[LESSONS.findIndex(l => l.id === lesson.id) + 1].id)}>Nächste Lektion</Button>}
      <Button block onClick={() => navigate("home")}>Zum Training</Button>
    </div>}
  </section>;
}

export function BasicsView({ done, start, onDone, onBack }: BasicsViewProps) {
  const [activeId, setActiveId] = useState<string | undefined>(start && LESSONS.some(l => l.id === start) ? start : undefined);
  const [completed, setCompleted] = useState(done);
  const lesson = LESSONS.find(l => l.id === activeId);
  return <main class="screen stack basics-screen">
    <header class="row">
      <button class="icon-btn" aria-label="Zurück" onClick={lesson ? () => setActiveId(undefined) : onBack}><ChevronLeft /></button>
      <h1 class="title-lg">Grundlagen</h1>
    </header>
    {lesson ? <LessonFlow key={lesson.id} lesson={lesson} onNext={setActiveId} onDone={id => {
      if (!completed.includes(id)) setCompleted([...completed, id]);
      onDone(id);
    }} /> : <>
      <p class="faint">Fünf kurze Lektionen über die wichtigsten Eröffnungsregeln.</p>
      <section class="panel stack basics-list" aria-label="Lektionen">
        {LESSONS.map((item, index) => <button class="basics-row" onClick={() => setActiveId(item.id)}>
          <span class="basics-row__number">{index + 1}</span><strong>{item.title}</strong>
          {completed.includes(item.id) && <span class="basics-row__done" role="img" aria-label="erledigt"><Check aria-hidden="true" /></span>}
        </button>)}
      </section>
    </>}
  </main>;
}

export function BasicsScreen() {
  const [done, setDone] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { void loadLessonsDone().then(items => { setDone(items); setLoaded(true); }); }, []);
  if (!loaded) return <main class="screen screen--full" aria-busy="true" />;
  return <BasicsView done={done} start={lessonParam()} onDone={id => {
    setDone(current => current.includes(id) ? current : [...current, id]);
    void markLessonDone(id);
  }} onBack={() => navigate("home")} />;
}
