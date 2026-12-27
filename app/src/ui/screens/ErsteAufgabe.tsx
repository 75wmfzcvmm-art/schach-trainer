/** Allererster Bildschirm: gleich eine Aufgabe lösen, Fragen kommen danach. Fest eingebaut (kein Laden) und ohne Wertung. */
import { Chess } from "chess.js";
import { useEffect, useRef, useState } from "preact/hooks";
import { playSound } from "../../core/audio";
import { haptic } from "../../core/haptics";
import { say } from "../../core/voice";
import { Board, type BoardProps } from "../components/Board";
import { Button } from "../components/Button";
import { Coach, type Mood } from "../components/Coach";
import { after, freeDests, sleep } from "./train/helpers";

/** Schäfermatt: Schwarz deckt f7 nicht, die Dame setzt matt. */
export const PARTIE = ["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6"];
export const LOESUNG = "h5f7";
const ZUG_MS = 550;

const start = new Chess().fen();
const ende = PARTIE.reduce((f, m) => after(f, m).fen, start);

export function ErsteAufgabe({ onDone, zugMs = ZUG_MS }: { onDone: () => void; zugMs?: number }) {
  const [fen, setFen] = useState(start);
  const [last, setLast] = useState<[string, string] | undefined>();
  const [phase, setPhase] = useState<"vorspiel" | "dran" | "falsch" | "fertig">("vorspiel");
  const [fehler, setFehler] = useState(0);
  const [coach, setCoach] = useState<{ mood: Mood; text: string }>({ mood: "happy", text: "Schau dir die Partie an. Gleich bist du dran." });
  const live = useRef(true);
  const zeige = (f: string, m?: string) => { setFen(f); setLast(m ? [m.slice(0, 2), m.slice(2, 4)] : undefined); };

  useEffect(() => {
    live.current = true;
    void (async () => {
      let f = start;
      await sleep(zugMs * 2);
      for (const m of PARTIE) {
        if (!live.current) return;
        f = after(f, m).fen;
        zeige(f, m);
        await sleep(zugMs);
      }
      if (!live.current) return;
      setPhase("dran");
      setCoach({ mood: "think", text: "Schwarz hat gerade einen Fehler gemacht. Setz ihn mit einem Zug matt!" });
    })();
    return () => { live.current = false; };
  }, []);

  const ziehen = async (from: string, to: string) => {
    if (phase !== "dran") return;
    const uci = from + to;
    zeige(after(fen, uci).fen, uci);
    if (uci === LOESUNG) {
      setPhase("fertig");
      playSound("correct");
      haptic("success");
      setCoach({ mood: "cheer", text: `${say("correct")} Schachmatt! Genau so übst du hier deine Eröffnungen.` });
      return;
    }
    const n = fehler + 1;
    setFehler(n);
    setPhase("falsch");
    playSound("wrong");
    haptic("error");
    setCoach({ mood: "warn", text: n === 1 ? "Noch nicht. Schau auf das Feld f7, dort ist der König schwach." : "Nimm die Dame und schlag auf f7." });
    await sleep(zugMs * 2);
    if (!live.current) return;
    zeige(ende, PARTIE.at(-1));
    setPhase("dran");
  };

  const hilfe: BoardProps["arrows"] = phase === "dran" && fehler > 1 ? [{ from: LOESUNG.slice(0, 2), to: LOESUNG.slice(2), color: "green" }] : [];
  return (
    <div class="einstieg">
      <div>
        <h1 class="title-xl">Eröffnungen, die sitzen.</h1>
        <p class="muted">Probier es gleich aus. Du spielst Weiß.</p>
      </div>
      <div class="brett-voll">
        <Board fen={fen} orientation="white" lastMove={last} arrows={hilfe} check={new Chess(fen).inCheck()}
          movable={phase === "dran" ? freeDests(fen) : null} onMove={(f, t) => void ziehen(f, t)}
          focus={phase === "dran" && fehler === 1 ? ["f7"] : []}
          badge={phase === "fertig" ? { square: "f7", kind: "correct" } : phase === "falsch" && last ? { square: last[1], kind: "wrong" } : null} />
      </div>
      <Coach mood={coach.mood} text={coach.text} />
      <div class="einstieg__unten">
        {phase === "fertig"
          ? <Button variant="primary" size="lg" block onClick={onDone}>Weiter</Button>
          : <Button variant="ghost" size="lg" block onClick={onDone}>Überspringen</Button>}
      </div>
    </div>
  );
}
