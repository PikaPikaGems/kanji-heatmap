import { useEffect, useRef, useState } from "react";
import type {
  ActiveReview,
  CardType,
  DueCard,
  EngineAPI,
  FsrsRating,
} from "engine-contract";
import { PRACTICE_SESSION_SIZE } from "@/components/shared-practice/constants";
import { copyForCode } from "@/lib/engine/engine-copy";
import { ratingIntervalLabels } from "@/lib/engine/format-interval";
import { refreshDueCounts } from "@/lib/engine/use-due-count";
import { useSteadyAccountStatus } from "@/lib/engine/use-account-status";
import { useEngineApi } from "@/lib/engine/use-engine-query";
import {
  useRememberEndScreen,
  useRestoredEndScreen,
} from "@/hooks/use-remembered-end-screen";
import type { MasteryCard } from "./use-mastery-item-lookup";

/** A card the user answered this round, with the rating it got. */
export type MasteryResult = {
  kanji: string;
  keyword: string;
  rating: FsrsRating;
};

/** A grade the engine refused, for the "weren't saved" report. */
export type SaveFailure = {
  kanji: string;
  rating: FsrsRating;
  code: string;
  /** Milliseconds, not a Date: it is saved as JSON with the end screen. */
  at: number;
};

/**
 * - `preparing`: the host screen is getting ready (writing loads its
 *   handwriting model); it calls `markPreparing()` then `start()`.
 * - `opening`: fetching the round or the next card.
 */
export type MasteryState =
  | { status: "start"; error?: string }
  | { status: "preparing" }
  | { status: "opening" }
  | {
      status: "card";
      review: ActiveReview;
      card: MasteryCard;
      /** Frozen interval label per rating, from the review's previews. */
      intervals: Record<FsrsRating, string>;
      /** 1-based place of this card in the round. */
      position: number;
      total: number;
    }
  | {
      status: "ended";
      /** A settings mismatch interrupted a round with answers to show. */
      reviewError?: string;
      /** Cards of this type still due right now. */
      moreDue: number;
      /** Cards reviewed since the start screen, now and before this round. */
      reviewed: ReviewedCount;
    };

type ReviewedCount = { now: number; before: number };

/** What the end screen needs to show again after a reload. */
type EndedRound = {
  /** Another account never sees this one's round. */
  userId: string | null;
  state: Extract<MasteryState, { status: "ended" }>;
  results: MasteryResult[];
  saveError: string | null;
  saveFailures: SaveFailure[];
};

/**
 * Due cards fetched per round, to pick the round's cards from. More than one
 * round, so cards that can't be graded (their word has no reading any more)
 * go to the back instead of filling every round. The pile holds at most one
 * card of a type per kanji (2,426 kanji), so this is all of them.
 */
const DUE_CANDIDATES_LIMIT = 3000;

/** 0: a card to grade, 1: one that can only be skipped, 2: can't be shown. */
const cardRank = (card: MasteryCard | null) => {
  if (card == null) return 2;
  return card.kind === "review" ? 0 : 1;
};

/**
 * One review round of a mastery game (host/guide/REVIEWS.md walkthrough):
 * `getDue` → per card `beginReview` → the game UI → `grade` → next card.
 * Cards that went stale or can't be shown are skipped silently; an open
 * handle is cancelled when the user leaves or skips the card or the screen.
 */
export const useMasterySession = ({
  cardType,
  getCard,
  wordFor,
}: {
  cardType: CardType;
  /** The card to show for a kanji's word (null: none, it is skipped). */
  getCard:
    | ((kanji: string, cardType: CardType, word: string) => MasteryCard | null)
    | null;
  /** The word a kanji's card asks about, from the pile (to order the round). */
  wordFor: ((kanji: string, cardType: CardType) => string | null) | null;
}) => {
  const api = useEngineApi();
  const account = useSteadyAccountStatus();
  const userId = account.kind === "active" ? account.userId : null;
  const game = `mastery.${cardType}`;
  const saved = useRestoredEndScreen<EndedRound>(game);
  const restored = saved?.userId === userId ? saved : null;
  const [state, setState] = useState<MasteryState>(
    restored?.state ?? { status: "start" }
  );
  const [results, setResults] = useState<MasteryResult[]>(
    restored?.results ?? []
  );
  const [saveError, setSaveError] = useState<string | null>(
    restored?.saveError ?? null
  );
  const [saveFailures, setSaveFailures] = useState<SaveFailure[]>(
    restored?.saveFailures ?? []
  );

  const ended: EndedRound | null =
    state.status === "ended"
      ? { userId, state, results, saveError, saveFailures }
      : null;
  useRememberEndScreen(game, ended);

  const queueRef = useRef<{ cards: DueCard[]; next: number }>({
    cards: [],
    next: 0,
  });
  // The card on screen, until it is graded or cancelled.
  const openCardRef = useRef<{ handleId: string; card: MasteryCard } | null>(
    null
  );
  // The grade call of the card just answered; the next card waits for it.
  const gradeRef = useRef<Promise<void>>(Promise.resolve());
  // Bumped when a round starts or stops, so a slow call from an earlier one
  // is dropped (and its handle cancelled) instead of showing a stale card.
  const runRef = useRef(0);
  const closedRef = useRef(false);
  // Read when a round ends, never rendered from directly.
  const reviewedRef = useRef<ReviewedCount>(
    restored?.state.reviewed ?? { now: 0, before: 0 }
  );

  // Effect needed: cancels the open review handle when the screen unmounts
  // (navigation), where no event handler runs.
  useEffect(() => {
    closedRef.current = false;
    return () => {
      closedRef.current = true;
      runRef.current += 1;
      const open = openCardRef.current;
      openCardRef.current = null;
      if (api && open) void api.reviews.cancel(open.handleId);
    };
  }, [api]);

  const openNext = async (engine: EngineAPI, run: number) => {
    const queue = queueRef.current;
    let reviewError: string | undefined;
    while (run === runRef.current && queue.next < queue.cards.length) {
      const card = queue.cards[queue.next];
      queue.next += 1;

      if (!getCard) continue;

      const opened = await engine.reviews.beginReview({
        kanji: card.kanji,
        cardType,
        expectedVersion: card.version,
      });
      if (run !== runRef.current) {
        if (opened.ok) void engine.reviews.cancel(opened.value.handleId);
        return;
      }
      if (!opened.ok) {
        // Missing compatible settings affects every remaining card.
        if (opened.error.code !== "schema_version_mismatch") continue;
        reviewError = copyForCode(opened.error.code);
        if (reviewedRef.current.now === reviewedRef.current.before) {
          setState({ status: "start", error: reviewError });
          return;
        }
        // Keep this round's results and any unsaved answers available.
        break;
      }
      // The card asks about the word it was added with.
      const shown = getCard(card.kanji, cardType, opened.value.word);
      if (!shown) {
        void engine.reviews.cancel(opened.value.handleId);
        continue;
      }
      openCardRef.current = { handleId: opened.value.handleId, card: shown };
      setState({
        status: "card",
        review: opened.value,
        card: shown,
        intervals: ratingIntervalLabels(opened.value),
        position: queue.next,
        total: queue.cards.length,
      });
      return;
    }
    if (run !== runRef.current) return;
    const left = await engine.reviews.getDueCount(cardType);
    if (run !== runRef.current) return;
    setState({
      status: "ended",
      reviewError,
      moreDue: left.ok ? left.value : 0,
      reviewed: { ...reviewedRef.current },
    });
  };

  /**
   * The round's cards, soonest due first: cards to grade, then cards that can
   * only be skipped. Cards that can't be shown at all are left out.
   */
  const pickRound = (due: DueCard[]): DueCard[] => {
    if (!getCard || !wordFor) return due.slice(0, PRACTICE_SESSION_SIZE);
    return due
      .map((card) => {
        const word = wordFor(card.kanji, cardType);
        // Not in the pile snapshot yet: beginReview will tell.
        const rank =
          word == null ? 0 : cardRank(getCard(card.kanji, cardType, word));
        return { card, rank };
      })
      .filter(({ rank }) => rank < 2)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, PRACTICE_SESSION_SIZE)
      .map(({ card }) => card);
  };

  const start = async () => {
    if (!api || closedRef.current) return;
    runRef.current += 1;
    const run = runRef.current;
    // "More" carries the count on; from the start screen it starts over.
    const reviewed = state.status === "ended" ? reviewedRef.current.now : 0;
    reviewedRef.current = { now: reviewed, before: reviewed };
    setResults([]);
    setSaveError(null);
    setSaveFailures([]);
    setState({ status: "opening" });

    const due = await api.reviews.getDue({
      cardType,
      limit: DUE_CANDIDATES_LIMIT,
    });
    if (run !== runRef.current) return;
    if (!due.ok) {
      setState({ status: "start", error: copyForCode(due.error.code) });
      return;
    }
    queueRef.current = { cards: pickRound(due.value), next: 0 };
    await openNext(api, run);
  };

  /** Grades the card on screen. Call once per card. */
  const grade = (rating: FsrsRating) => {
    const open = openCardRef.current;
    if (!api || !open) return;
    openCardRef.current = null;
    const { handleId } = open;
    const { item } = open.card;
    const answered = { kanji: item.kanji, keyword: item.keyword, rating };

    gradeRef.current = (async () => {
      const result = await api.reviews.grade({ handleId, rating });
      // The header dot and start screen shouldn't wait for the next poll.
      refreshDueCounts();
      if (result.ok) {
        reviewedRef.current.now += 1;
        setResults((prev) => [...prev, answered]);
        return;
      }
      // A rejected grade leaves the handle open.
      void api.reviews.cancel(handleId);
      // stale_version: the card changed elsewhere, skip it silently.
      if (result.error.code === "stale_version") return;
      reviewedRef.current.now += 1;
      setResults((prev) => [...prev, answered]);
      setSaveError(copyForCode(result.error.code));
      setSaveFailures((prev) => [
        ...prev,
        { kanji: item.kanji, rating, code: result.error.code, at: Date.now() },
      ]);
    })();
  };

  /** Moves on after the card's feedback. */
  const next = async () => {
    if (!api || closedRef.current) return;
    runRef.current += 1;
    const run = runRef.current;
    setState({ status: "opening" });
    await gradeRef.current;
    await openNext(api, run);
  };

  /** Moves on without grading the card on screen (its handle is cancelled). */
  const skip = async () => {
    if (!api || closedRef.current) return;
    const open = openCardRef.current;
    openCardRef.current = null;
    if (open) void api.reviews.cancel(open.handleId);
    await next();
  };

  /** Back to the start screen, cancelling the open card. */
  const leave = () => {
    runRef.current += 1;
    const open = openCardRef.current;
    openCardRef.current = null;
    if (api && open) void api.reviews.cancel(open.handleId);
    setState({ status: "start" });
  };

  const markPreparing = () => setState({ status: "preparing" });

  const progress = (): number => {
    if (state.status === "ended") return 100;
    if (state.status !== "card") return 0;
    return ((state.position - 1) / state.total) * 100;
  };

  return {
    state,
    results,
    saveError,
    saveFailures,
    progress: progress(),
    start,
    grade,
    next,
    skip,
    leave,
    markPreparing,
  };
};
