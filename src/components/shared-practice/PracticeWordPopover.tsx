import { GenericPopover } from "@/components/common/GenericPopover";
import { SpeakButton } from "@/components/common/SpeakButton";
import { WordAiExplain } from "@/components/common/VocabPopoverContent";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { KanjiKeywordCard } from "@/components/dependent/routing/global-links";
import { DottedSeparator } from "@/components/ui/dotted-separator";
import { WordFrequencyTags } from "@/components/sections/KanjiDetails/WordFrequencyTags";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import { cn } from "@/lib/utils";
import type { PracticeWord } from "./types";

/** Each kanji of the word as the vocab popover's kanji cards, not clickable. */
const WordKanjiCards = ({ word }: { word: string }) => {
  const getKanjiInfo = useGetKanjiInfoFn();
  const cards = [...new Set(word)].flatMap((char) => {
    const keyword = getKanjiInfo?.(char)?.keyword;
    return keyword ? [{ char, keyword }] : [];
  });
  if (cards.length === 0) return null;

  return (
    <div className="flex flex-wrap justify-center">
      {cards.map(({ char, keyword }) => (
        <KanjiKeywordCard key={char} kanji={char} keyword={keyword} />
      ))}
    </div>
  );
};

/**
 * A word in a dashed pill, for games and their info modal. Tapping it opens
 * the word: its readings and speak button, its gloss then the word itself,
 * its tags; below a dotted rule, each of its kanji with the kanji's keyword;
 * then "✨ AI Explain" when AI study tools are set up. The kanji don't link
 * anywhere, so a player stays in the game.
 */
export const PracticeWordPopover = ({
  word,
  fallbackGloss,
  className,
}: {
  word: PracticeWord;
  /** Shown when the word has no gloss of its own. */
  fallbackGloss?: string;
  className?: string;
}) => {
  const gloss = word.englishGloss || fallbackGloss;
  return (
    <GenericPopover
      // Inside a drawer or dialog: modal, or the popover can't be clicked.
      modal
      focusOnOpen={false}
      trigger={
        <button
          type="button"
          lang="ja"
          className={cn(
            "px-2 py-2 transition-colors border border-dashed rounded-2xl cursor-pointer kanji-font border-foreground/30 hover:bg-foreground/10 hover:border-foreground/60 active:bg-foreground/20",
            className
          )}
        >
          {word.word}
        </button>
      }
      contentClassName="w-72 max-w-[calc(100vw-1.5rem)] p-0"
      content={
        <div className="flex flex-col items-center px-3 pt-3 pb-2 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1">
            {word.reading.split("・").map((reading) => (
              <RomajiBadge key={reading} kana={reading} />
            ))}
            <span aria-hidden className="text-muted-foreground">
              ·
            </span>
            <SpeakButton word={word.word} iconType="volume-2" />
          </div>
          {gloss && (
            <p className="px-2 pt-1 text-xs font-bold text-muted-foreground text-pretty">
              {gloss}
              <span aria-hidden> · </span>
              <span lang="ja" className="kanji-font whitespace-nowrap">
                {word.word}
              </span>
            </p>
          )}
          <WordFrequencyTags word={word.word} className="justify-center pt-2" />
          <DottedSeparator className="w-full my-2 border-foreground/20" />
          <WordKanjiCards word={word.word} />
          <div className="w-full mt-2">
            <WordAiExplain word={word.word} english={word.englishGloss} />
          </div>
        </div>
      }
    />
  );
};
