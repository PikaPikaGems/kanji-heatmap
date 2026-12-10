import type { ReactNode } from "react";
import { BlurredGloss } from "@/components/shared-practice";
import {
  GameHeader,
  type GamePosition,
} from "@/components/shared-practice/GameHeader";
import { PromptWord } from "@/components/recognition-practice-v1/PromptWord";
import type { PracticeItem } from "@/components/shared-practice";
import { PracticeButton } from "@/components/ui/practice-button";

/**
 * A reading card that can't be graded: its word is no longer an anchor word
 * and has no reading in our data, so there is no answer to check. Shows the
 * word, `notice` (what happened and how to switch words) and Skip, which
 * leaves the card due and moves on.
 */
export const NoReadingCard = ({
  item,
  position,
  notice,
  onSkip,
  onEnd,
}: {
  item: PracticeItem;
  position: GamePosition;
  notice: ReactNode;
  onSkip: () => void;
  onEnd: () => void;
}) => (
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
      {notice}
      <PracticeButton variant="secondary" size="md" autoFocus onClick={onSkip}>
        Skip
      </PracticeButton>
    </div>
  </div>
);
