import { useState } from "react";
import { PracticeButton } from "@/components/ui/practice-button";
import { useArmedConfirmKey } from "@/hooks/use-armed-confirm-key";
import {
  feedbackTitle,
  getGradeBand,
  gradeMessage,
  guessVersusAnswer,
} from "@/lib/dakanji-grade";
import { StrokeOrderPlayer } from "../StrokeOrderPlayer";
import { StrokePreview } from "../StrokePreview";
import { WritingPracticeModal } from "../WritingPracticeModal";
import type {
  DrawingGrader,
  DrawingSnapshot,
  GradeRankInfo,
  PracticeItem,
} from "../types";
import { ItemReveal } from "./ItemReveal";
import { NextKanjiFooter, PracticeDrawerShell } from "./PracticeDrawerShell";

type FeedbackKind = "noKanji" | "correct" | "incorrect";

type FeedbackCopyInput = {
  kind: FeedbackKind;
  kanji: string;
  grade: GradeRankInfo;
  grader: DrawingGrader;
};

const getTitle = ({ kind, kanji, grade, grader }: FeedbackCopyInput) => {
  if (kind === "noKanji") return "No worries — here it is";
  if (grader === "strict") return feedbackTitle(kind, grade);
  if (kind === "correct") return "🎉 That's the one!";
  if (grader === "rough") {
    return (
      guessVersusAnswer(grade.topGuess, kanji) ?? "No worries — here it is"
    );
  }
  return feedbackTitle(kind, grade);
};

/** What the recognizer made of the drawing, unless the title already says it. */
const getDrawingNote = ({ kind, kanji, grade, grader }: FeedbackCopyInput) => {
  if (grader === "none") return null;
  if (grader === "rough") {
    return kind === "correct" ? guessVersusAnswer(grade.topGuess, kanji) : null;
  }
  const band = getGradeBand(grade.rank);
  const inTitle = (kind === "correct") === (band !== "not-quite");
  return band !== "awesome" && !inTitle ? gradeMessage(kanji, grade) : null;
};

/** Side-by-side preview size; stays under ~42vw so 320px phones don't overflow. */
const PREVIEW_SIZE = 130;

const ENTER_OR_SPACE = ["Enter", " "] as const;

export const FeedbackDrawer = ({
  open,
  kind,
  item,
  grade,
  drawing,
  grader,
  nextLabel,
  nextReview,
  onNext,
}: {
  open: boolean;
  kind: FeedbackKind;
  item: PracticeItem;
  grade: GradeRankInfo;
  drawing: DrawingSnapshot | null;
  grader: DrawingGrader;
  /** Mastery game: "Continue" (the card is already rated, even a miss). */
  nextLabel?: string;
  /** Mastery game: when the card is due again, "10 months". */
  nextReview?: string;
  onNext: () => void;
}) => {
  const [practiceOpen, setPracticeOpen] = useState(false);

  // Enter/Space → Next Kanji. Arm after a beat so the key that opened
  // feedback (e.g. Enter on Select → Next) doesn't also advance.
  useArmedConfirmKey({
    onConfirm: onNext,
    enabled: open && !practiceOpen,
    keys: ENTER_OR_SPACE,
  });

  const copyInput = { kind, kanji: item.kanji, grade, grader };
  const title = getTitle(copyInput);
  const drawingNote = getDrawingNote(copyInput);

  // Celebrate any correct pick when the drawing isn't strictly graded.
  const bounce =
    kind === "correct" && (grader !== "strict" || grade.rank === 0);

  return (
    <>
      <PracticeDrawerShell
        open={open}
        showHandle={false}
        title={title}
        titleClassName={bounce ? "animate-practice-bounce-soft" : undefined}
        description={<ItemReveal item={item} />}
        footer={
          <NextKanjiFooter
            label={nextLabel}
            nextReview={nextReview}
            onNext={onNext}
          />
        }
      >
        {kind === "noKanji" ? (
          <div className="flex flex-col items-center gap-2 px-3 pb-2 mt-4 overflow-y-auto sm:px-4">
            {/* Mount only while open so DMAK doesn't finish animating off-screen. */}
            {open && (
              <StrokeOrderPlayer kanji={item.kanji} size={PREVIEW_SIZE + 30} />
            )}
            <PracticeButton
              size="default"
              variant="ghost"
              className="text-sm underline underline-offset-4 decoration-dotted"
              onClick={() => setPracticeOpen(true)}
            >
              Practice More
            </PracticeButton>
          </div>
        ) : (
          <div className="px-2 pt-4 pb-2 mt-2 overflow-y-auto sm:px-3">
            {drawingNote && (
              <p className="px-2 mb-4 text-xs font-semibold text-center text-muted-foreground">
                {drawingNote}
              </p>
            )}
            {/* flex + w-fit keeps the two columns tight (grid max-w-* stretched them apart). */}
            <div className="flex flex-row items-start justify-center gap-2 mx-auto w-fit sm:gap-3">
              <div className="flex flex-col items-center gap-2 shrink-0 min-w-[155px]">
                <p className="text-xs font-bold uppercase text-muted-foreground">
                  You Drew
                </p>
                {drawing && drawing.strokes.length > 0 ? (
                  <StrokePreview
                    strokes={drawing.strokes}
                    sourceSize={drawing.width}
                    displaySize={PREVIEW_SIZE}
                  />
                ) : (
                  <div
                    className="flex items-center justify-center text-sm border-2 border-dashed text-muted-foreground rounded-3xl"
                    style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
                  >
                    —
                  </div>
                )}
                <PracticeButton
                  size="default"
                  variant="ghost"
                  className="text-sm underline underline-offset-4 decoration-dotted"
                  onClick={() => setPracticeOpen(true)}
                >
                  Practice More
                </PracticeButton>
              </div>
              <div className="flex flex-col items-center gap-2  shrink-0 min-w-[155px]">
                <p className="text-xs font-bold uppercase text-muted-foreground">
                  Stroke Order
                </p>
                {open && (
                  <StrokeOrderPlayer kanji={item.kanji} size={PREVIEW_SIZE} />
                )}
              </div>
            </div>
          </div>
        )}
      </PracticeDrawerShell>

      <WritingPracticeModal
        open={practiceOpen}
        onOpenChange={setPracticeOpen}
        kanji={item.kanji}
      />
    </>
  );
};
