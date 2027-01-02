/** Analyse eigener chess.com-Partien (Design §9.4) und Suche nach wiederholten Fehlern (§9.3). */
import { Chess } from "chess.js";
import { BookmarkX, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Lightbulb, RefreshCw, RotateCcw, Save, Search, SkipForward, Swords } from "lucide-preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { evalLabel, evalText, judgeRetry, nextMistakeIndex, verdictLabel } from "../../core/analysisNav";
import { loadBook, type Book } from "../../core/book";
import { fetchRecentGames, idbMonthCache, type GameSummary } from "../../core/chesscom";
import { winChance, type Verdict } from "../../core/classify";
import { engine, ENGINE_VERSION } from "../../core/engine";
import { mergeMistake, mistakeCard } from "../../core/mistakes";
import { REVIEW_FORMAT, reviewGame, type Review } from "../../core/review";
import { loadSettings, saveSettings } from "../../core/settings";
import type { Card, Side } from "../../core/types";
import { makeWatchLines, type WatchLines } from "../../core/topLines";
import type { EngineLine } from "../../core/uci";
import { getCards, getMeta, putCards, putMeta } from "../../data/db";
import { Badge, type BadgeKind } from "../components/Badge";
import { Board } from "../components/Board";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { EmptyState, Skeleton, toast } from "../components/Feedback";
import { EngineLines } from "../components/EngineLines";
import { EvalBar } from "../components/EvalBar";
import { EvalGraph } from "../components/EvalGraph";
import { MoveList } from "../components/MoveList";
import { KingGlyph } from "./Openings";
import { extras } from "../features";
import { useTopLines } from "./train/useTopLines";
import { MyMistakes } from "./MyMistakes";
import { RepeatedMistakes } from "./RepeatedMistakes";
import { CHESSCOM_NOTE } from "../notices";
import { PrivacyLink } from "../components/PrivacyLink";
import { logView } from "../../core/practiceLog";
import { loadSkins } from "../../core/skins";
import { sammlung } from "../features";

export interface GameDeps {
  analyse(fen: string): Promise<EngineLine[]>;
  /** Die drei besten Linien zur gezeigten Stellung (fehlt: keine Anzeige). */
  lines?: WatchLines;
  cancel(): void;
  loadReview(url: string): Promise<Review | undefined>;
  saveReview(url: string, r: Review): Promise<void>;
  book(): Promise<Book>;
  saveCard(card: Card): Promise<void>;
}

export const realDeps: GameDeps = {
  analyse: fen => engine.analyse(fen, { multipv: 2 }),
  lines: makeWatchLines((fen, opts) => engine.analyse(fen, opts)),
  cancel: () => engine.cancelAll(),
  loadReview: url => getMeta<Review>(`review:${url}`),
  saveReview: (url, r) => putMeta(`review:${url}`, r),
  book: loadBook,
  async saveCard(card) {
    const existing = (await getCards("")).find(c => c.id === card.id);
    await putCards([existing ? mergeMistake(existing, card) : card]);
  },
};

const RESULT: Record<GameSummary["result"], { label: string; chip: string }> = {
  win: { label: "Sieg", chip: "chip--mint" }, loss: { label: "Niederlage", chip: "chip--coral" }, draw: { label: "Remis", chip: "" },
};
const TIME: Record<string, string> = { bullet: "Bullet", blitz: "Blitz", rapid: "Schnell", daily: "Täglich", classical: "Klassisch" };
const MY_ERRORS: Verdict[] = ["inaccuracy", "mistake", "blunder"];
const COUNTED: Verdict[] = ["book", "strong", "solid", "inaccuracy", "mistake", "blunder"];
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" });

/** Eine Partie: schrittweise Analyse, Brett, Verlauf, Zugliste, Fehler üben und speichern. */
export function GameView({ game, deps, onBack }: { game: GameSummary; deps: GameDeps; onBack: () => void }) {
  const [review, setReview] = useState<Review | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ply, setPly] = useState(0);
  const [showBest, setShowBest] = useState(false);
  const [retry, setRetry] = useState<{ fen: string; feedback?: { ok: boolean; text: string } } | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    (async () => {
      try {
        const cached = await deps.loadReview(game.url);
        if (cached && cached.engineVersion === ENGINE_VERSION && cached.format === REVIEW_FORMAT) { if (alive.current) setReview(cached); return; }
        const { book } = await deps.book();
        const r = await reviewGame(game.pgn, deps.analyse, book, f => alive.current && setProgress(f));
        if (!alive.current) return;
        await deps.saveReview(game.url, r);
        setReview(r);
      } catch (e) {
        if (alive.current) setError((e as Error).message);
      }
    })();
    return () => { alive.current = false; deps.cancel(); };
  }, [game.url]);

  const me = game.myColor;
  const [worn, setWorn] = useState<Record<string, string> | null>(null);
  useEffect(() => { if (!sammlung.on) return; loadSkins().then(s => setWorn(Object.keys(s.worn).length ? s.worn : null), () => undefined); }, []);
  const move = review && ply > 0 ? review.moves[ply - 1] : null;
  const fen = move ? move.fenAfter : review?.moves[0]?.fenBefore ?? new Chess().fen();
  // Beim eigenen Versuch bleiben die Linien weg, sonst stünde die Lösung da.
  const { top } = useTopLines(deps.lines, review && !retry ? fen : null);
  const counts = useMemo(() => {
    const c: Partial<Record<Verdict, number>> = {};
    for (const m of review?.moves ?? []) if (m.color === me) c[m.verdict] = (c[m.verdict] ?? 0) + 1;
    return c;
  }, [review]);

  const go = (p: number) => { setPly(Math.max(0, Math.min(review?.moves.length ?? 0, p))); setShowBest(false); setRetry(null); };

  async function tryMove(from: string, to: string) {
    if (!retry || !review || !move) return;
    const g = new Chess(retry.fen);
    let uci = from + to;
    try { const m = g.move({ from, to, promotion: "q" }); uci = m.from + m.to + (m.promotion ?? ""); } catch { return; }
    const lines = g.isGameOver() ? [] : await deps.analyse(g.fen());
    if (!alive.current) return;
    const stm = lines.length ? winChance(lines[0].cp, lines[0].mate) : g.isCheckmate() ? 0 : 0.5;
    const winAfter = 1 - stm;
    const prevWhite = ply > 1 ? review.moves[ply - 2].whiteWin : review.startWhiteWin;
    const winBefore = move.color === "white" ? prevWhite : 1 - prevWhite;
    const j = judgeRetry(Math.max(0, winBefore - winAfter), uci === move.best);
    setRetry({ fen: retry.fen, feedback: { ok: j.accepted, text: j.accepted ? `${j.label}! Das ist eine gute Lösung.` : `${j.label}. Versuch es noch einmal.` } });
  }

  async function saveAsCard() {
    if (!review || !move) return;
    const history = review.moves.slice(0, ply - 1).map(m => m.uci);
    const card = await mistakeCard({ history, fen: move.fenBefore, side: move.color, played: [{ uci: move.uci, san: move.san, gameUrl: game.url }] },
      deps.analyse, (await deps.book()).names);
    await deps.saveCard(card);
    toast("Gespeichert. Die Stellung kommt unter „Meine Fehler“ ins Training.");
  }

  if (error) return <div class="stack"><Button variant="ghost" icon={<ChevronLeft />} onClick={onBack}>Zurück</Button><EmptyState icon={<Swords />} title="Analyse nicht möglich" text={error} /></div>;
  if (!review) return (
    <div class="stack">
      <Button variant="ghost" icon={<ChevronLeft />} onClick={onBack}>Zurück</Button>
      <div class="panel stack">
        <strong>Analysiere die Partie … {Math.round(progress * 100)} %</strong>
        <div class="session-bar"><div class="session-bar__fill" style={{ transform: `scaleX(${progress})` }} /></div>
        <p class="faint">Stockfish rechnet direkt auf deinem Gerät. Das Ergebnis wird gespeichert.</p>
      </div>
    </div>
  );

  const mine = move && move.color === me;
  const canPractice = mine && MY_ERRORS.includes(move!.verdict);
  const boardFen = retry ? retry.fen : fen;
  const turn: Side = boardFen.split(" ")[1] === "b" ? "black" : "white";
  const whiteWin = move ? move.whiteWin : review.startWhiteWin;
  const arrows = showBest && move?.best ? [{ from: move.best.slice(0, 2), to: move.best.slice(2, 4), color: "green" as const }] : [];

  return (
    <div class="stack game-view">
      <div class="row row--between">
        <Button variant="ghost" size="sm" icon={<ChevronLeft />} onClick={onBack}>Partien</Button>
        <span class={`chip ${RESULT[game.result].chip}`}>{RESULT[game.result].label}</span>
      </div>
      <div class="panel accuracy">
        {(["white", "black"] as Side[]).map(side => (
          <div class={`accuracy__side ${side === me ? "accuracy__side--me" : ""}`}>
            <span class="faint"><KingGlyph side={side} /> {side === me ? "Du" : game.opponent}</span>
            <span class="accuracy__num num">{review.accuracy[side].toFixed(1).replace(".", ",")}</span>
          </div>
        ))}
      </div>
      <div class="board-row">
        <EvalBar whiteWin={whiteWin} text={move ? evalText(move.evalWhite) : ""} label={move ? evalLabel(move.evalWhite) : undefined} orientation={me} />
        <div class="grow">
          <Board fen={boardFen} orientation={me} lastMove={!retry && move ? [move.uci.slice(0, 2), move.uci.slice(2, 4)] : undefined}
            badge={!retry && move ? { square: move.uci.slice(2, 4), kind: move.verdict as BadgeKind } : null} arrows={arrows}
            movable={retry ? { color: turn, dests: dests(retry.fen) } : null} onMove={(f, t) => void tryMove(f, t)}
            skins={sammlung.on && worn ? { side: me, worn } : undefined} />
        </div>
      </div>
      {move && (
        <div class="move-info">
          <Badge kind={move.verdict as BadgeKind} large />
          <div class="grow">
            <strong>{Math.ceil(move.ply / 2)}{move.color === "white" ? "." : "…"} {move.san} – {verdictLabel(move.verdict)}</strong>
            {showBest && move.bestSan && move.best !== move.uci && <p class="muted">Besser war {move.bestSan}.</p>}
          </div>
        </div>
      )}
      {deps.lines && !retry && <EngineLines top={top} fen={fen} title />}
      {retry?.feedback && <Coach mood={retry.feedback.ok ? "happy" : "warn"} text={retry.feedback.text} />}
      {retry && !retry.feedback && <Coach mood="neutral" text="Finde einen besseren Zug." />}
      <EvalGraph moves={review.moves} startWhiteWin={review.startWhiteWin} current={ply} onSelect={go} />
      <div class="nav-row">
        <button class="icon-btn" aria-label="Zum Anfang" onClick={() => go(0)}><ChevronsLeft /></button>
        <button class="icon-btn" aria-label="Zug zurück" onClick={() => go(ply - 1)}><ChevronLeft /></button>
        <button class="icon-btn" aria-label="Zug vor" onClick={() => go(ply + 1)}><ChevronRight /></button>
        <button class="icon-btn" aria-label="Zum Ende" onClick={() => go(review.moves.length)}><ChevronsRight /></button>
        <Button size="sm" icon={<SkipForward />} onClick={() => { const n = nextMistakeIndex(review.moves, ply, me); n > 0 ? go(n) : toast("Keine weiteren Fehler."); }}>Nächster Fehler</Button>
      </div>
      {canPractice && (
        <div class="action-grid">
          <Button size="sm" icon={<Lightbulb />} onClick={() => setShowBest(s => !s)}>Bester Zug</Button>
          <Button size="sm" icon={<RotateCcw />} onClick={() => setRetry({ fen: move!.fenBefore })}>Nochmal versuchen</Button>
          <Button size="sm" variant="primary" icon={<Save />} onClick={() => void saveAsCard()}>Als Karte speichern</Button>
        </div>
      )}
      <MoveList moves={review.moves} current={ply} onSelect={go} />
      <div class="panel counts">
        {COUNTED.filter(v => counts[v]).map(v => (
          <span class="count"><Badge kind={v} /> <span class="num">{counts[v]}</span> <span class="faint">{verdictLabel(v)}</span></span>
        ))}
      </div>
      <p class="faint about">Eigene Bewertung: Stockfish rechnet auf deinem Gerät (Tiefe 12), Genauigkeit nach der Lichess-Formel.</p>
    </div>
  );
}

function dests(fen: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const m of new Chess(fen).moves({ verbose: true })) out.set(m.from, [...(out.get(m.from) ?? []), m.to]);
  return out;
}

/** Reiter „Analyse“: Name, Partieliste, wiederholte Fehler. */
/** Gleicher Name wie der Reiter im Menü. */
const TITEL = () => (extras.on ? "Analyse" : "Meine Partien");

export function AnalyseScreen() {
  useEffect(() => { void logView("analyse").catch(() => undefined); }, []);
  const [user, setUser] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const [open, setOpen] = useState<GameSummary | null>(null);
  const [repeated, setRepeated] = useState(false);
  const [mine, setMine] = useState(false);

  async function load(u: string) {
    setLoading(true);
    try {
      const s = await loadSettings();
      const r = await fetchRecentGames(u, s.gameCount, { excludeBullet: s.excludeBullet, cache: idbMonthCache() });
      setGames(r.games); setFailed(r.failedMonths);
      await putMeta(`games:${u}`, r.games);
    } catch (e) {
      const cached = await getMeta<GameSummary[]>(`games:${u}`);
      if (cached) { setGames(cached); toast(`${(e as Error).message} Zeige gespeicherte Partien.`); } else toast((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings().then(async s => {
      setUser(s.chesscomUser);
      if (s.chesscomUser) setGames((await getMeta<GameSummary[]>(`games:${s.chesscomUser}`)) ?? null);
    });
  }, []);

  if (user === null) return <main class="screen" />;
  if (open) return <main class="screen"><GameView game={open} deps={realDeps} onBack={() => setOpen(null)} /></main>;
  if (mine) return <main class="screen"><MyMistakes onBack={() => setMine(false)} /></main>;
  if (repeated && games) return <main class="screen"><RepeatedMistakes games={games} onBack={() => setRepeated(false)} /></main>;

  if (!user) return (
    <main class="screen stack">
      <h1 class="title-xl">{TITEL()}</h1>
      <div class="panel panel--hero stack">
        <Coach mood="neutral" text="Zeig mir deine chess.com-Partien. Ich suche Fehler, die du öfter machst." />
        <div class="field">
          <label for="cc-user">Dein chess.com-Name</label>
          <input id="cc-user" class="input" autocapitalize="off" autocomplete="off" spellcheck={false} value={name} aria-describedby="cc-user-note"
            onInput={e => setName((e.target as HTMLInputElement).value)} placeholder="Name bei chess.com" />
        </div>
        <Button variant="primary" size="lg" block disabled={!name.trim()} onClick={async () => {
          const u = name.trim().toLowerCase();
          await saveSettings({ ...(await loadSettings()), chesscomUser: u });
          setUser(u); void load(u);
        }}>Partien laden</Button>
        <p class="faint" id="cc-user-note">{CHESSCOM_NOTE} Ausgewertet wird auf diesem Gerät. <PrivacyLink /></p>
      </div>
    </main>
  );

  return (
    <main class="screen stack">
      <header class="row row--between">
        <div><h1 class="title-xl">{TITEL()}</h1><p class="muted">{user} auf chess.com</p></div>
        <button class="icon-btn" aria-label="Partien neu laden" onClick={() => void load(user)} disabled={loading}><RefreshCw class={loading ? "spin" : ""} /></button>
      </header>
      {games && games.length > 0 && (
        <Button variant="primary" size="lg" block icon={<Search />} onClick={() => setRepeated(true)}>Wiederholte Fehler suchen</Button>
      )}
      <Button size="lg" block icon={<BookmarkX />} onClick={() => setMine(true)}>Meine Fehler</Button>
      {failed.length > 0 && <p class="chip chip--coral">Nicht geladen: {failed.join(", ")}</p>}
      {!games && (loading ? <div class="stack">{[0, 1, 2, 3].map(() => <Skeleton h={64} r={18} />)}</div>
        : <Button size="lg" block onClick={() => void load(user)}>Partien laden</Button>)}
      {games && games.length === 0 && <EmptyState icon={<Swords />} title="Keine passenden Partien" text="Spiele ein paar Partien auf chess.com und lade dann neu." />}
      {games && games.length > 0 && (
        <div class="panel game-list">
          {games.map(g => (
            <button class="game-row" onClick={() => setOpen(g)}>
              <KingGlyph side={g.myColor} />
              <div class="grow">
                <strong>gegen {g.opponent}</strong>
                <span class="faint">{fmtDate(g.date)}, {TIME[g.timeClass] ?? g.timeClass}</span>
              </div>
              <span class={`chip ${RESULT[g.result].chip}`}>{RESULT[g.result].label}</span>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
