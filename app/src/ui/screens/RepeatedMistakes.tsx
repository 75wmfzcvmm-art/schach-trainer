import { ChevronLeft } from "lucide-preact";
import type { GameSummary } from "../../core/chesscom";
import { Button } from "../components/Button";

/** Platzhalter bis Task 27. */
export function RepeatedMistakes({ onBack }: { games: GameSummary[]; onBack: () => void }) {
  return <div class="stack"><Button variant="ghost" icon={<ChevronLeft />} onClick={onBack}>Zurück</Button></div>;
}
