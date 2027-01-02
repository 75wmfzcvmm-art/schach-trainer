/** Typen und kleine Hilfen rund ums Training. */
import type { ComponentType } from "preact";
import type { Tempo } from "../../../core/adapt";
import type { ChallengeResult } from "../../../core/challenge";
import { challengeLink } from "../../../core/challenge";
import type { Evaluation } from "../../../core/evaluate";
import type { WatchLines } from "../../../core/topLines";
import type { Idea } from "../../../core/ideas";
import type { SessionPlan } from "../../../core/sessionPlan";
import type { Result } from "../../../core/state";
import type { Milestone, Stage } from "../../../core/stage";
import type { Card } from "../../../core/types";
import type { MoveNote } from "../../../data/notes";
import type { BoardProps } from "../../components/Board";
import { toast } from "../../components/Feedback";

export interface TrainSummary { total: number; correct: number; ms: number; newlyMastered: number }

/** Was beim ersten Durchgang einer Karte passiert ist. */
export interface Attempt {
  mistakes: number;
  /** Startfeld war schon vor dem ersten Versuch markiert. */
  hinted: boolean;
  /** Irgendwann war ein Feld markiert, auch erst nach einem Fehler. */
  helped: boolean;
  revealed: boolean;
  /** Anfangs-, Schluss- oder Trostkarte. */
  guided: boolean;
}
export const NO_HELP: Attempt = { mistakes: 0, hinted: false, helped: false, revealed: false, guided: false };

/** Ergebnis der Karte für eine Herausforderung: Versuche = Fehler + 1, Sekunden seit Kartenstart (beide 0–999). */
export function challengeResult(mistakes: number, elapsedMs: number): ChallengeResult {
  const clamp = (n: number) => Math.max(0, Math.min(999, Math.round(n)));
  return { tries: clamp(mistakes + 1), seconds: clamp(elapsedMs / 1000) };
}

/** Link teilen (Handy) oder in die Zwischenablage kopieren (Rechner); Abbrechen und Fehler bleiben still. */
export async function shareChallenge(cardId: string, result: ChallengeResult): Promise<void> {
  const url = challengeLink(cardId, result);
  try {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      await navigator.share({ title: "Zugzy-Herausforderung", text: "Schaffst du diese Falle?", url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast("Link kopiert");
  } catch { /* Teilen ist freiwillig: Abbruch oder verweigerte Freigabe nicht melden */ }
}

/** Ergebnis der Wertung; `milestone`: Stufe, die jetzt gefeiert wird. */
export interface Graded { mastered: boolean; due?: Date; stage?: Stage; milestone?: Milestone | null }

export interface TrainDeps {
  /** Aktiviert Erklärungen zu Schachbegriffen für Anfänger. */
  beginner?: boolean;
  grade(card: Card, result: Result, elapsedMs: number, attempt?: Attempt): Promise<Graded>;
  /** Lerntempo: steuert die unauffällige Hilfe (Standard: medium). */
  tempo?: Tempo;
  /** Noch nie geübt (Stand zu Beginn der Einheit). */
  isNew?(id: string): boolean;
  /** Neue Linie mit bekanntem Anfang: Das Brett spielt ihn vor (fehlt: immer die ganze Linie). */
  knownStart?(card: Card): Card;
  /** Leichter Anfang und sicherer Schluss der Einheit. */
  plan?: Pick<SessionPlan, "openingId" | "closing" | "encore">;
  /** Leichte Karte, die nach einem Fehler zuerst kommt. */
  comfort?(rest: Card[]): Card | undefined;
  threat(fen: string): Promise<{ arrow: [string, string]; text: string }>;
  exists(id: string): boolean;
  onFinish(summary: TrainSummary): void;
  onExit?(): void;
  replayMs?: number;
  replyMs?: number;
  /** Obergrenze für das ganze Vorspiel (lange Vorspiele laufen schneller). */
  replayTotalMs?: number;
  /** Gleitdauer der Figuren. */
  animationMs?: number;
  nextMs?: number;
  /** Pause zwischen Lob und Erklärung der Karte. */
  explainMs?: number;
  /** Abstand, in dem bei „Am Brett zeigen“ die Pfeile eines Schritts nacheinander erscheinen. */
  walkStepMs?: number;
  timeLimitMs?: number;
  /** Bewertung der gezeigten Stellung für den Balken neben dem Brett (fehlt: kein Balken). */
  evaluate?(fen: string): Promise<Evaluation>;
  /** Die drei besten Linien beim freien Weiterspielen (fehlt: keine Anzeige). */
  lines?: WatchLines;
  /** Aktuelle Folge richtig gelöster Karten (für die Rangliste). */
  onCombo?(combo: number): void;
  /** Karten in Folge richtig aus früheren Sitzungen – die Kombo zählt dort weiter. */
  initialCombo?: number;
  /** Serienschutz für die Blitz-Serie: Vorrat, Video-Möglichkeit, Verbrauch und Verdienst. */
  shields?: { count: number; canVideo: boolean; use: () => Promise<boolean>; earnByVideo: () => Promise<number> };
  /** Blitze für eine gelöste Karte verbuchen (serie: richtige in Folge einschließlich dieser, 0 = nach Fehler gelöst); liefert die Gutschrift. */
  credit?(serie: number): Promise<number>;
  /** Blitz-Guthaben beim Start der Sitzung (fehlt: keine Anzeige). */
  initialBalance?: number;
  /** Angelegte Skins (Startfeld aus Sicht von Weiß → Skin); gelten für die eigene Seite der Karte. */
  skinsWorn?: Record<string, string>;
  /** Erklärung eines Zugs aus der Erklärungsdatei der Eröffnung (Linien-Karten). */
  note?(fen: string, uci: string): MoveNote | undefined;
  /** true genau einmal am Tag, wenn mit dieser Karte das Tagesziel erreicht ist (Standard: Merker in Meta). */
  claimCelebration?(): Promise<boolean>;
  /** Plan der Eröffnung und Idee der Variante (fehlt: keine Ideen). */
  idea?(card: Card): Idea | undefined;
  /** „Warum dieser Zug?“ aus der Engine: kurze Sätze zum Lösungszug in der Stellung fen. */
  why?(fen: string, uci: string): Promise<string[]>;
  Board?: ComponentType<BoardProps>;
}

export type Phase = "replay" | "play" | "busy" | "wrong" | "showing" | "shown" | "practice" | "solved";
