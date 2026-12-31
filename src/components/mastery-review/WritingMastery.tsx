import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { useLocalStorage } from "@/hooks/use-local-storage";
import KanjiDrawerGlobal from "@/components/screens/ListScreen/Drawer/KanjiDrawerGlobal";
import { PracticeShell } from "@/components/shared-practice";
import type { MasteryGrading } from "@/components/shared-practice";
import { Game } from "@/components/production-practice-v1/Game";
import { ModelErrorLighterRecognizer } from "@/components/production-practice-v1/ModelErrorLighterRecognizer";
import { ModelErrorNoRecognizer } from "@/components/production-practice-v1/ModelErrorNoRecognizer";
import { ModelLoadingScreen } from "@/components/production-practice-v1/ModelLoadingScreen";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from "@/components/production-practice-v1/constants";
import type { ProductionPracticeSettings } from "@/components/production-practice-v1/types";
import { useHandwritingBackend } from "@/components/production-practice-v1/use-handwriting-backend";
import { snapshotValue } from "@/lib/engine/store-cache";
import { ratingIntervalWords } from "@/lib/engine/format-interval";
import { useSteadyAccountStatus } from "@/lib/engine/use-account-status";
import { useSteadyReviewPile } from "@/lib/engine/use-review-pile";
import { writingMasteryPageMeta } from "@/lib/pages/practice-pages";
import { getMasteryBlocker } from "./get-mastery-blocker";
import { MasteryEndScreen } from "./MasteryEndScreen";
import { MasteryGateScreen } from "./MasteryGateScreen";
import { MasteryLoading } from "./MasteryLoading";
import { MasteryStartScreen } from "./MasteryStartScreen";
import {
  useMasteryItemLookup,
  type MasteryCard,
} from "./use-mastery-item-lookup";
import { RetiredWordNote } from "@/components/dependent/review-pile/RetiredWordNote";
import { useMasterySession } from "./use-mastery-session";
import type { GamePosition } from "@/components/shared-practice/GameHeader";

const ignoreProgress = () => {};

type WritingMasterySession = ReturnType<typeof useMasterySession>;
type Handwriting = ReturnType<typeof useHandwritingBackend>;

const WritingMasteryCard = ({
  card,
  settings,
  gradingEnabled,
  grading,
  recognize,
  position,
  onNext,
  onSkip,
  onEnd,
}: {
  card: MasteryCard;
  position: GamePosition;
  settings: ProductionPracticeSettings;
  gradingEnabled: boolean;
  grading: MasteryGrading;
  recognize: Handwriting["recognize"];
  onNext: () => void;
  /** Moves on without grading (after switching to the new words). */
  onSkip: () => void;
  onEnd: () => void;
}) => {
  // Filler for the look-alike grid: the other kanji in the review pile.
  const pile = snapshotValue(useSteadyReviewPile());

  return (
    <Game
      sessionItems={[card.item]}
      settings={settings}
      randomKanjiPool={pile?.map((entry) => entry.kanji) ?? []}
      gradingEnabled={gradingEnabled}
      grading={grading}
      recognize={recognize}
      onProgress={ignoreProgress}
      onComplete={onNext}
      onEnd={onEnd}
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
  );
};

const WritingMasteryPhase = ({
  session,
  handwriting,
  ready,
  blocker,
  onStart,
  onChooseBackend,
  onCancelPrepare,
}: {
  session: WritingMasterySession;
  handwriting: Handwriting;
  ready: boolean;
  blocker: string | null;
  onStart: () => void;
  onChooseBackend: (chosen: "kanjicanvas" | "none") => void;
  onCancelPrepare: () => void;
}) => {
  const [settings] = useLocalStorage<ProductionPracticeSettings>(
    SETTINGS_KEY,
    DEFAULT_SETTINGS
  );
  const { state } = session;
  const { loadPhase } = handwriting;

  if (state.status === "start") {
    return (
      <div className="h-full animate-fade-in">
        <MasteryStartScreen
          heading={writingMasteryPageMeta.heading}
          description={writingMasteryPageMeta.description}
          cardType="writing"
          ready={ready}
          blocker={blocker}
          error={state.error}
          onStart={onStart}
        />
      </div>
    );
  }

  if (state.status === "preparing") {
    if (loadPhase.status === "loading-dakanji") {
      return <ModelLoadingScreen message="Loading handwriting model…" />;
    }
    if (loadPhase.status === "loading-backup") {
      return <ModelLoadingScreen message="Trying a lighter recognizer…" />;
    }
    if (loadPhase.status === "error-lighter") {
      return (
        <ModelErrorLighterRecognizer
          errorReport={loadPhase.errorReport}
          onContinue={() => onChooseBackend("kanjicanvas")}
          onCancel={onCancelPrepare}
        />
      );
    }
    return (
      <ModelErrorNoRecognizer
        errorReport={loadPhase.errorReport}
        onContinue={() => onChooseBackend("none")}
        onCancel={onCancelPrepare}
      />
    );
  }

  if (state.status === "ended") {
    return (
      <MasteryEndScreen
        results={session.results}
        reviewError={state.reviewError}
        saveError={session.saveError}
        saveFailures={session.saveFailures}
        cardType="writing"
        moreDue={state.moreDue}
        reviewed={state.reviewed}
        onMore={onStart}
        onDone={session.leave}
      />
    );
  }

  if (state.status !== "card") return <MasteryLoading />;

  return (
    <div key={state.review.handleId} className="h-full animate-fade-in">
      <WritingMasteryCard
        card={state.card}
        position={{ index: state.position - 1, total: state.total }}
        settings={settings}
        gradingEnabled={handwriting.gradingEnabled}
        grading={{
          intervals: state.intervals,
          nextReviews: ratingIntervalWords(state.review),
          onGrade: session.grade,
        }}
        recognize={handwriting.recognize}
        onNext={() => void session.next()}
        onSkip={() => void session.skip()}
        onEnd={session.leave}
      />
    </div>
  );
};

const WritingMasteryRun = ({ blocker }: { blocker: string | null }) => {
  const { getCard, wordFor } = useMasteryItemLookup();
  const session = useMasterySession({
    cardType: "writing",
    getCard,
    wordFor,
  });
  const handwriting = useHandwritingBackend();

  // Warm the handwriting recognizer first (a confirm screen if it falls
  // back), then fetch the round.
  const start = () => {
    void handwriting.warmThenCommit(
      () => void session.start(),
      session.markPreparing
    );
  };

  const chooseBackend = (chosen: "kanjicanvas" | "none") => {
    const commit = handwriting.chooseBackend(chosen);
    if (commit) {
      commit();
      return;
    }
    session.leave();
  };

  const cancelPrepare = () => {
    handwriting.reset();
    session.leave();
  };

  return (
    <>
      <PracticeShell progress={session.progress}>
        <WritingMasteryPhase
          session={session}
          handwriting={handwriting}
          ready={getCard != null}
          blocker={blocker}
          onStart={start}
          onChooseBackend={chooseBackend}
          onCancelPrepare={cancelPrepare}
        />
      </PracticeShell>

      {/* The start screen suggests a kanji and the end screen's tiles link to
          theirs; both open the kanji drawer. */}
      {(session.state.status === "start" ||
        session.state.status === "ended") && <KanjiDrawerGlobal />}
    </>
  );
};

/** /writing-mastery: review due writing cards from the review pile. */
const WritingMastery = () => {
  useHtmlDocumentTitle(writingMasteryPageMeta.heading);
  const status = useSteadyAccountStatus();

  if (status.kind !== "active") {
    return (
      <PracticeShell progress={0}>
        <MasteryGateScreen
          status={status}
          feature={writingMasteryPageMeta.title}
        />
      </PracticeShell>
    );
  }

  return (
    <WritingMasteryRun
      key={status.userId}
      blocker={getMasteryBlocker(status)}
    />
  );
};

export default WritingMastery;
