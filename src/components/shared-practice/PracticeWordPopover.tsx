import type { ReactNode } from "react";
import { GenericPopover } from "@/components/common/GenericPopover";
import { VocabPopoverContent } from "@/components/common/VocabPopoverContent";
import { WordFrequencyTags } from "@/components/sections/KanjiDetails/WordFrequencyTags";
import { useWordKanjis } from "@/kanji-worker/kanji-worker-hooks";
import { cn } from "@/lib/utils";
import type { PracticeWord } from "./types";

/**
 * A word in a dashed pill, for games and their info modal. Tapping it opens
 * the regular vocab popover (kanji with keywords, tags, reading and gloss,
 * AI Explain when set up, word actions) in its game form: the kanji aren't
 * links and there is no "Explore in the wild" list.
 */
export const PracticeWordPopover = ({
  word,
  fallbackGloss,
  readingPrefix,
  className,
  trigger,
}: {
  word: PracticeWord;
  /** Shown when the word has no gloss of its own. */
  fallbackGloss?: string;
  /** Put before the reading in the popover, e.g. ⚓⚓ for a main anchor word. */
  readingPrefix?: string;
  className?: string;
  /** Replaces the word pill, e.g. the reading games' eye button. */
  trigger?: ReactNode;
}) => {
  const gloss = word.englishGloss || fallbackGloss;
  const wordKanjis = useWordKanjis(word.word);
  return (
    <GenericPopover
      // Inside a drawer or dialog: modal, or the popover can't be clicked.
      modal
      focusOnOpen={false}
      trigger={
        trigger ?? (
          <button
            type="button"
            lang="ja"
            className={cn(
              "px-3.5 py-2.5 transition-colors border border-dashed rounded-2xl cursor-pointer kanji-font border-foreground/30 hover:bg-foreground/10 hover:border-foreground/60 active:bg-foreground/20",
              className
            )}
          >
            {word.word}
          </button>
        )
      }
      content={
        <VocabPopoverContent
          word={word.word}
          kana={word.reading}
          wordKanjis={wordKanjis}
          definition={gloss}
          optionalSection={
            <WordFrequencyTags
              word={word.word}
              className="justify-center pb-2"
            />
          }
          inPractice
          readingPrefix={readingPrefix}
        />
      }
    />
  );
};
