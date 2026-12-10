import { useState } from "react";
import { BlurredGloss } from "@/components/shared-practice";
import {
  GameHeader,
  type GamePosition,
} from "@/components/shared-practice/GameHeader";
import { PromptWord } from "@/components/recognition-practice-v1/PromptWord";
import type { PracticeItem } from "@/components/shared-practice";
import {
  RetiredWordNote,
  SwitchWordsDialog,
} from "@/components/dependent/review-pile/RetiredWordNote";
import { PracticeButton } from "@/components/ui/practice-button";
import type { RetiredWord } from "@/lib/engine/retired-words";
import { cn } from "@/lib/utils";

/**
 * A reading card that can't be graded: its word is no longer an anchor word
 * and has no reading in our data, so there is no answer to check. Shows the
 * word, the note on what happened, then Skip (the card stays due) and Switch
 * (asks first, then starts the kanji over with its new anchor words). Both
 * move on to the next card.
 */
export const NoReadingCard = ({
  item,
  retired,
  position,
  onSkip,
  onEnd,
}: {
  item: PracticeItem;
  retired: RetiredWord;
  position: GamePosition;
  onSkip: () => void;
  onEnd: () => void;
}) => {
  const [switching, setSwitching] = useState(false);
  const { newWords } = retired;

  return (
    <div className="relative flex flex-col w-full h-full gap-5 [@media(pointer:fine)]:justify-center [@media(pointer:fine)]:gap-8">
      <GameHeader position={position} recorded={false} onLeave={onEnd} />
      <div className="flex flex-col items-center px-4 pt-8 text-center shrink-0">
        <PromptWord item={item} answered highlightKanji={item.kanji} />
        {item.englishGloss && (
          <BlurredGloss
            text={item.englishGloss}
            resetKey={item.word}
            blurrable={false}
            className="mt-2"
          />
        )}
      </div>
      <div className="flex flex-col w-full max-w-xl gap-4 px-3 mx-auto shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <RetiredWordNote retired={[retired]} variant="no-reading" />
        <div className={cn("grid gap-2", newWords && "grid-cols-2")}>
          <PracticeButton
            variant="secondary"
            size="md"
            autoFocus
            onClick={onSkip}
          >
            Skip
          </PracticeButton>
          {newWords && (
            <PracticeButton
              variant="primary"
              size="md"
              onClick={() => setSwitching(true)}
            >
              Switch
            </PracticeButton>
          )}
        </div>
      </div>
      {newWords && (
        <SwitchWordsDialog
          kanji={retired.kanji}
          newWords={newWords}
          open={switching}
          onOpenChange={setSwitching}
          onSwitched={onSkip}
        />
      )}
    </div>
  );
};
