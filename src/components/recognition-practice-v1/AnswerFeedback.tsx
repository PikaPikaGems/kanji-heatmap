import { PracticeButton } from "@/components/ui/practice-button";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { SpeakButtonView } from "@/components/common/SpeakButton";
import { NextReviewNote } from "@/components/shared-practice/NextReviewNote";
import { PracticeWordPopover } from "@/components/shared-practice/PracticeWordPopover";
import { Button } from "@/components/ui/button";
import { Eye, Volume2 } from "@/components/icons";
import { useArmedConfirmKey } from "@/hooks/use-armed-confirm-key";
import { useSpeakWithStatus } from "@/hooks/use-jp-speak";
import { useSpeakKeys } from "@/hooks/use-speak-keys";

/** Inline answer reveal shown in place of the input controls. */
export const AnswerFeedback = ({
  correct,
  reading,
  word,
  englishGloss,
  nextReview,
  onNext,
}: {
  correct: boolean;
  reading: string;
  word: string;
  englishGloss: string;
  /** Mastery game: when the card is due again, "10 months". */
  nextReview?: string;
  onNext: () => void;
}) => {
  const readings = reading
    .split("・")
    .map((r) => r.trim())
    .filter(Boolean);

  // Don't treat the Enter that opened feedback as "Continue".
  useArmedConfirmKey({ onConfirm: onNext });

  // Only mounted once answered, so ! and @ can't give the reading away.
  const normal = useSpeakWithStatus(word);
  const slow = useSpeakWithStatus(word, true);
  useSpeakKeys({ speak: normal.speak, speakSlowly: slow.speak });

  return (
    <div
      className="flex flex-col items-center gap-8"
      role="status"
      aria-live="polite"
      aria-label={correct ? "Correct" : "Forgot"}
    >
      <div className="flex flex-wrap items-center justify-center gap-1 animate-practice-bounce-soft">
        <p>{correct ? "🎉 ·" : ""}</p>
        {/* The word's vocab popover, as the writing games' answer words open. */}
        <PracticeWordPopover
          word={{ word, reading, englishGloss }}
          trigger={
            <Button
              variant="outline"
              size="iconXl"
              aria-label={`Show ${word}'s details`}
            >
              <Eye />
            </Button>
          }
        />
        {/* One button for both speeds, so it shows @'s spinner too. */}
        <SpeakButtonView
          status={slow.status === "preparing" ? slow.status : normal.status}
          onSpeak={normal.speak}
          icon={<Volume2 />}
          label="Say it"
        />
        {readings.map((r) => (
          <RomajiBadge key={r} kana={r} />
        ))}
      </div>
      <div className="flex flex-col items-center w-full gap-3 animate-fade-in">
        {nextReview && <NextReviewNote interval={nextReview} />}
        <PracticeButton size="lg" className="max-w-xs" onClick={onNext}>
          Continue
        </PracticeButton>
      </div>
    </div>
  );
};
