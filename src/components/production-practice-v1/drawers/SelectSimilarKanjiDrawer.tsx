import { PracticeButton } from "@/components/ui/practice-button";
import {
  FORGOT_HINT,
  FORGOT_KEYS,
  RATING_KEYS,
  RatingButtons,
  RatingLabel,
  ratingForKey,
} from "@/components/shared-practice";
import type { PassingRating } from "@/components/shared-practice";
import type { FsrsRating } from "engine-contract";
import { useEnterAction } from "@/hooks/use-enter-action";
import { KeyHint } from "@/components/common/KeyHint";
import { gradeHeadline, roughGradeHeadline } from "@/lib/dakanji-grade";
import {
  KanjiTile,
  KanjiTileGrid,
} from "@/components/shared-practice/KanjiTileGrid";
import type { DrawingGrader, GradeRankInfo, UngradedReason } from "../types";
import { PracticeDrawerShell } from "./PracticeDrawerShell";

const CONFIRM_KEYS = ["Enter", " "] as const;

/** Writing Mastery: rate the pick instead of a plain Next. */
type PickRating = {
  intervals: Record<FsrsRating, string>;
  onRate: (rating: PassingRating) => void;
};

/**
 * Writing Mastery's row, the same as Reading Mastery's once a reading
 * matches: Forgot until a kanji is picked, then Hard / Good / Easy. With a
 * rough grader Forgot stays on, so the user can fail their own drawing.
 */
const RatingFooter = ({
  rating,
  hasSelection,
  canForget,
  onForgot,
}: {
  rating: PickRating;
  hasSelection: boolean;
  canForget: boolean;
  onForgot: () => void;
}) => (
  <div className="grid grid-cols-4 gap-2 px-3 sm:px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-w-lg mx-auto w-full">
    <PracticeButton
      variant="danger"
      size="md"
      className="gap-1.5 px-1 text-xs sm:text-sm whitespace-nowrap"
      aria-keyshortcuts="?"
      disabled={!canForget}
      onClick={onForgot}
    >
      <RatingLabel
        label="Forgot"
        interval={rating.intervals.again}
        hint={canForget ? FORGOT_HINT : undefined}
      />
    </PracticeButton>
    <RatingButtons
      intervals={rating.intervals}
      disabled={!hasSelection}
      onRate={rating.onRate}
    />
  </div>
);

const pickTitle = (grader: DrawingGrader, rank: number) => {
  if (grader === "none") return "Pick the kanji";
  if (grader === "rough") return roughGradeHeadline(rank);
  return gradeHeadline(rank);
};

const pickDescription = ({
  grader,
  grade,
  ungraded,
}: {
  grader: DrawingGrader;
  grade: GradeRankInfo;
  ungraded?: UngradedReason;
}) => {
  if (ungraded === "failed") {
    return "Couldn't grade this drawing — pick the kanji instead.";
  }
  if (ungraded === "unknown-kanji") {
    return "Stroke grading doesn't cover this kanji — choose the one that fits.";
  }
  if (grader === "none") {
    return "Stroke grading isn't available — choose the character that fits.";
  }
  if (grader === "rough" || grade.inTop10) return "Which kanji did you draw?";
  return "Which kanji is correct?";
};

export const SelectSimilarKanjiDrawer = ({
  open,
  grade,
  candidates,
  selected,
  grader,
  ungraded,
  rating,
  onSelect,
  onForgot,
  onNext,
}: {
  open: boolean;
  grade: GradeRankInfo;
  candidates: string[];
  selected: string | null;
  grader: DrawingGrader;
  /** This card alone is pick-only, with a quiet notice saying why. */
  ungraded?: UngradedReason;
  /**
   * Mastery game: Hard / Good / Easy (H / G / E, Enter = Good) rate the
   * pick in place of Next, and "?" is Forgot while that button is on. A
   * "Not quite" drawing from a strict grader counts as Forgot whatever is
   * picked, so it keeps the plain Forgot / Next.
   */
  rating?: PickRating;
  onSelect: (k: string | null) => void;
  onForgot: () => void;
  onNext: () => void;
}) => {
  const hasSelection = selected != null;
  const canPass = grader !== "strict" || grade.inTop10;
  // The user judges a roughly graded drawing, so they can still fail it after
  // picking the right kanji.
  const canForget = !hasSelection || grader === "rough";
  const passRating = canPass ? rating : undefined;

  useEnterAction(onNext, open && hasSelection && !passRating, CONFIRM_KEYS);
  useEnterAction(
    passRating ? (key) => passRating.onRate(ratingForKey(key) ?? "good") : null,
    open && hasSelection,
    RATING_KEYS
  );
  useEnterAction(onForgot, open && rating != null && canForget, FORGOT_KEYS);

  const title = pickTitle(grader, grade.rank);
  const description = pickDescription({ grader, grade, ungraded });

  return (
    <PracticeDrawerShell
      open={open}
      autoFocus
      title={title}
      description={description}
      footer={
        passRating ? (
          <RatingFooter
            rating={passRating}
            hasSelection={hasSelection}
            canForget={canForget}
            onForgot={onForgot}
          />
        ) : (
          <div className="grid grid-cols-2 gap-2 px-3 sm:px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-w-md mx-auto w-full">
            <PracticeButton
              variant="danger"
              size="md"
              disabled={!canForget}
              onClick={onForgot}
            >
              Forgot
              {rating && canForget && <KeyHint>{FORGOT_HINT}</KeyHint>}
            </PracticeButton>
            <PracticeButton
              variant="primary"
              size="md"
              disabled={!hasSelection}
              onClick={onNext}
            >
              Next
            </PracticeButton>
          </div>
        )
      }
    >
      <div className="px-3 pb-2 overflow-y-auto sm:px-4">
        <KanjiTileGrid className="sm:grid-cols-6 sm:max-w-2xl">
          {candidates.map((c, i) => {
            const isSelected = selected === c;
            return (
              <KanjiTile
                key={c}
                kanji={c}
                selected={isSelected}
                autoFocus={i === 0}
                ariaLabel={isSelected ? `Deselect ${c}` : `Select ${c}`}
                onClick={() => onSelect(isSelected ? null : c)}
              />
            );
          })}
        </KanjiTileGrid>
      </div>
    </PracticeDrawerShell>
  );
};
