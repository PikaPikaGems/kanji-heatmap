import { useEffect, useState } from "react";
import { useSetOpenedParam } from "@/hooks/routing-hooks";
import {
  useRememberEndScreen,
  useRestoredEndScreen,
} from "@/hooks/use-remembered-end-screen";
import {
  type SaveError,
  useActivityRecorder,
} from "@/lib/engine/use-activity-recorder";
import {
  practiceRoundRecord,
  type PracticeActivityType,
} from "@/lib/practice/activity";
import { runCardId, writeSavedRun } from "./saved-run";
import { PracticeItem } from "./types";

export type PracticeSessionPhase = "initial" | "loading" | "playing" | "ended";

/** What the end screen needs to show again, and to go on with the run. */
type EndedPracticeRound<TResult> = {
  progress: number;
  deck: PracticeItem[];
  dealt: { cursor: number; roundStart: number };
  results: TResult[];
  runResults: TResult[];
  hasMore: boolean;
  filtersKey: string;
  saveError: SaveError | null;
};

/**
 * Shared practice-session state machine used by the recognition and
 * production practice screens: deck/cursor bookkeeping, chunked sessions,
 * retry-the-forgotten-ones flow, and phase transitions.
 *
 * Divergent behavior is injected:
 * - `onPlay`: wraps the transition into "playing" (production warms the
 *   handwriting model first and may park the phase on "loading").
 * - `onSessionStart`: runs at the start of a user-initiated session
 *   (recognition focuses its keyboard-primer input).
 * - `onGoToInitial`: extra state resets when returning to the start screen.
 */
export const usePracticeSession = <
  TResult extends PracticeItem & { correct: boolean },
>({
  activityType,
  sessionSize,
  onPlay,
  onSessionStart,
  onGoToInitial,
}: {
  activityType: PracticeActivityType;
  sessionSize: number;
  onPlay?: (commitPlaying: () => void) => void;
  onSessionStart?: () => void;
  onGoToInitial?: () => void;
}) => {
  const restored =
    useRestoredEndScreen<EndedPracticeRound<TResult>>(activityType);
  const [phase, setPhase] = useState<PracticeSessionPhase>(
    restored ? "ended" : "initial"
  );
  const [progress, setProgress] = useState(restored?.progress ?? 0);
  const [deck, setDeck] = useState<PracticeItem[]>(restored?.deck ?? []);
  // How many deck items have been dealt into rounds, now and when this round
  // started (the progress bar counts up from one to the other).
  const [dealt, setDealt] = useState(
    restored?.dealt ?? { cursor: 0, roundStart: 0 }
  );
  const { cursor } = dealt;
  const [sessionItems, setSessionItems] = useState<PracticeItem[]>([]);
  const [sessionKey, setSessionKey] = useState(0);
  const [results, setResults] = useState<TResult[] | null>(
    restored?.results ?? null
  );
  const [runResults, setRunResults] = useState<TResult[]>(
    restored?.runResults ?? []
  );
  const [hasMore, setHasMore] = useState(restored?.hasMore ?? true);
  const setOpenedKanji = useSetOpenedParam();
  const recorder = useActivityRecorder(restored?.saveError);
  // The run's filters, for saving it; set when a run starts.
  const [filtersKey, setFiltersKey] = useState(restored?.filtersKey ?? "");

  const ended: EndedPracticeRound<TResult> | null =
    phase === "ended" && results
      ? {
          progress,
          deck,
          dealt,
          results,
          runResults,
          hasMore,
          filtersKey,
          saveError: recorder.saveError,
        }
      : null;
  useRememberEndScreen(activityType, ended);

  // Effect needed: syncs the external ?open= URL param — the kanji drawer is
  // only allowed on the end screen, and this also clears a stale param when
  // the page is entered directly with one in the URL.
  useEffect(() => {
    if (phase !== "ended") {
      setOpenedKanji(null);
    }
  }, [phase, setOpenedKanji]);

  const commitPlaying = () => setPhase("playing");

  /** Prepare the next session's state, then enter "playing" (via onPlay). */
  const play = (
    items: PracticeItem[],
    nextCursor: number,
    roundStart: number,
    builtDeck?: PracticeItem[]
  ) => {
    recorder.startRound();
    if (builtDeck) setDeck(builtDeck);
    setSessionItems(items);
    setDealt({ cursor: nextCursor, roundStart });
    setSessionKey((k) => k + 1);
    setProgress(0);
    setResults(null);
    if (onPlay) {
      onPlay(commitPlaying);
    } else {
      commitPlaying();
    }
  };

  const goToInitial = () => {
    setProgress(0);
    setResults(null);
    setRunResults([]);
    setHasMore(true);
    setDeck([]);
    setDealt({ cursor: 0, roundStart: 0 });
    setSessionItems([]);
    onGoToInitial?.();
    setPhase("initial");
  };

  /**
   * Starts a run on `builtDeck`, from its first item or, when continuing a
   * saved run, from `startAt`.
   */
  const startGame = (
    builtDeck: PracticeItem[],
    newFiltersKey: string,
    startAt = 0
  ) => {
    onSessionStart?.();
    setRunResults([]);
    setHasMore(true);
    setFiltersKey(newFiltersKey);
    const kanji = builtDeck.map((item) => runCardId(activityType, item));
    writeSavedRun(activityType, {
      filtersKey: newFiltersKey,
      kanji,
      cursor: startAt,
    });
    const chunk = builtDeck.slice(startAt, startAt + sessionSize);
    play(chunk, startAt + chunk.length, startAt, builtDeck);
  };

  const finishSession = (sessionResults: TResult[]) => {
    const forgottens = sessionResults.filter((r) => !r.correct);
    const moreLeft = forgottens.length > 0 || cursor < deck.length;

    void recorder.recordRound(practiceRoundRecord(activityType));
    setRunResults((prev) => [...prev, ...sessionResults]);
    setResults(sessionResults);
    setHasMore(moreLeft);
    if (!moreLeft) setProgress(100);
    writeSavedRun(
      activityType,
      moreLeft
        ? {
            filtersKey,
            kanji: deck.map((item) => runCardId(activityType, item)),
            cursor,
          }
        : null
    );
    setPhase("ended");
  };

  const startNextSession = () => {
    if (!hasMore) return;
    onSessionStart?.();

    const forgottens = (results ?? [])
      .filter((r) => !r.correct)
      .map(
        ({
          kanji,
          word,
          reading,
          englishGloss,
          keyword,
          fontIndex,
          secondary,
        }) =>
          ({
            kanji,
            word,
            reading,
            englishGloss,
            keyword,
            fontIndex,
            ...(secondary ? { secondary } : {}),
          }) satisfies PracticeItem
      );

    const remaining = deck.slice(cursor);
    const pool = [...forgottens, ...remaining];
    if (pool.length === 0) {
      // Nothing left — treat as complete rather than looping forever.
      setHasMore(false);
      setPhase("ended");
      return;
    }

    const chunk = pool.slice(0, sessionSize);
    const fromRemaining = Math.max(0, chunk.length - forgottens.length);
    play(chunk, cursor + fromRemaining, cursor);
  };

  return {
    phase,
    setPhase,
    progress,
    setProgress,
    deck,
    cursor,
    deckProgress: {
      seen: cursor,
      seenBefore: dealt.roundStart,
      total: deck.length,
    },
    sessionItems,
    sessionKey,
    results,
    runResults,
    hasMore,
    saveError: recorder.saveError,
    play,
    goToInitial,
    startGame,
    finishSession,
    startNextSession,
  };
};
