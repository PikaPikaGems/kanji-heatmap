import { useRef } from "react";
import type { CardType } from "engine-contract";
import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { useLocalStorage } from "@/hooks/use-local-storage";
import KanjiDrawerGlobal from "@/components/screens/ListScreen/Drawer/KanjiDrawerGlobal";
import { PracticeShell } from "@/components/shared-practice";
import { Game } from "@/components/recognition-practice-v1/Game";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from "@/components/recognition-practice-v1/constants";
import type { RecognitionPracticeSettings } from "@/components/recognition-practice-v1/types";
import { useLockVisualViewportScroll } from "@/components/recognition-practice-v1/use-lock-visual-viewport-scroll";
import { ratingIntervalWords } from "@/lib/engine/format-interval";
import { useSteadyAccountStatus } from "@/lib/engine/use-account-status";
import { focusInPlace } from "@/lib/focus-in-place";
import {
  readingMasteryPageMeta,
  type PracticePageMeta,
} from "@/lib/pages/practice-pages";
import { getMasteryBlocker } from "./get-mastery-blocker";
import { MasteryEndScreen } from "./MasteryEndScreen";
import { MasteryGateScreen } from "./MasteryGateScreen";
import { MasteryLoading } from "./MasteryLoading";
import { MasteryStartScreen } from "./MasteryStartScreen";
import { NoReadingCard } from "./NoReadingCard";
import { RetiredWordNote } from "@/components/dependent/review-pile/RetiredWordNote";
import { useMasteryItemLookup } from "./use-mastery-item-lookup";
import { useMasterySession } from "./use-mastery-session";

const ignoreProgress = () => {};

type ReadingMasterySession = ReturnType<typeof useMasterySession>;

/** The reading card types: Reading I (main word) and Reading II (secondary word). */
export type ReadingCardType = Exclude<CardType, "writing">;

const ReadingMasteryPhase = ({
  page,
  cardType,
  session,
  ready,
  blocker,
  onStart,
  onNext,
  onSkip,
}: {
  page: PracticePageMeta;
  cardType: ReadingCardType;
  session: ReadingMasterySession;
  ready: boolean;
  blocker: string | null;
  onStart: () => void;
  onNext: () => void;
  onSkip: () => void;
}) => {
  const [settings] = useLocalStorage<RecognitionPracticeSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS
  );
  const { state } = session;

  if (state.status === "start") {
    return (
      <div className="h-full animate-fade-in">
        <MasteryStartScreen
          heading={page.heading}
          description={page.description}
          cardType={cardType}
          ready={ready}
          blocker={blocker}
          error={state.error}
          onStart={onStart}
        />
      </div>
    );
  }

  if (state.status === "ended") {
    return (
      <MasteryEndScreen
        results={session.results}
        reviewError={state.reviewError}
        saveError={session.saveError}
        saveFailures={session.saveFailures}
        cardType={cardType}
        moreDue={state.moreDue}
        reviewed={state.reviewed}
        onMore={onStart}
        onDone={session.leave}
      />
    );
  }

  if (state.status !== "card") return <MasteryLoading />;

  const { card } = state;
  const position = { index: state.position - 1, total: state.total };
  if (card.kind === "no-reading") {
    return (
      <div key={state.review.handleId} className="h-full animate-fade-in">
        <NoReadingCard
          item={card.item}
          retired={card.retired}
          position={position}
          onSkip={onSkip}
          onEnd={session.leave}
        />
      </div>
    );
  }

  return (
    <div key={state.review.handleId} className="h-full animate-fade-in">
      <Game
        sessionItems={[card.item]}
        sound={settings.sound ?? { enabled: true, type: "correct" }}
        grading={{
          intervals: state.intervals,
          nextReviews: ratingIntervalWords(state.review),
          onGrade: session.grade,
        }}
        onProgress={ignoreProgress}
        onComplete={onNext}
        onEnd={session.leave}
        position={position}
        notice={
          card.retired && (
            <RetiredWordNote
              retired={[card.retired]}
              variant="review"
              onSwitched={onSkip}
            />
          )
        }
      />
    </div>
  );
};

const ReadingMasteryRun = ({
  page,
  cardType,
  blocker,
}: {
  page: PracticePageMeta;
  cardType: ReadingCardType;
  blocker: string | null;
}) => {
  const { getCard, wordFor } = useMasteryItemLookup();
  const session = useMasterySession({ cardType, getCard, wordFor });
  const primerRef = useRef<HTMLInputElement | null>(null);

  useLockVisualViewportScroll();

  // Focus the sr-only primer inside the tap itself, so the soft keyboard
  // opens with the round and stays open while the next card loads.
  const start = () => {
    focusInPlace(primerRef.current);
    void session.start();
  };
  // After the round's last card the end screen has no input, so the
  // keyboard must not be kept open for it.
  const keepKeyboardOpen = () => {
    const { state } = session;
    const isLast = state.status === "card" && state.position >= state.total;
    if (!isLast) focusInPlace(primerRef.current);
  };
  const next = () => {
    keepKeyboardOpen();
    void session.next();
  };
  const skip = () => {
    keepKeyboardOpen();
    void session.skip();
  };

  return (
    <>
      <input
        ref={primerRef}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
      />
      <PracticeShell progress={session.progress}>
        <ReadingMasteryPhase
          page={page}
          cardType={cardType}
          session={session}
          ready={getCard != null}
          blocker={blocker}
          onStart={start}
          onNext={next}
          onSkip={skip}
        />
      </PracticeShell>

      {/* The start screen suggests a kanji and the end screen's tiles link to
          theirs; both open the kanji drawer. */}
      {(session.state.status === "start" ||
        session.state.status === "ended") && <KanjiDrawerGlobal />}
    </>
  );
};

/**
 * A reading mastery game: review due cards of `cardType` from the review
 * pile, each asking for the reading of the word it was added with
 * (/reading-mastery and /reading-mastery-2).
 */
export const ReadingMasteryGame = ({
  page,
  cardType,
}: {
  page: PracticePageMeta;
  cardType: ReadingCardType;
}) => {
  useHtmlDocumentTitle(page.heading);
  const status = useSteadyAccountStatus();

  if (status.kind !== "active") {
    return (
      <PracticeShell progress={0}>
        <MasteryGateScreen status={status} feature={page.title} />
      </PracticeShell>
    );
  }

  return (
    <ReadingMasteryRun
      key={status.userId}
      page={page}
      cardType={cardType}
      blocker={getMasteryBlocker(status)}
    />
  );
};

/** /reading-mastery: Reading I, the main words' readings. */
const ReadingMastery = () => (
  <ReadingMasteryGame page={readingMasteryPageMeta} cardType="reading" />
);

export default ReadingMastery;
