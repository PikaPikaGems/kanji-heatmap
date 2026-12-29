import { cn } from "@/lib/utils";
import { WordTagBadges } from "@/components/sections/KanjiDetails/WordTagBadges";
import { toTagsWordEntry } from "@/lib/kanji/anchor-words";
import { useWordTags } from "@/providers/kanji-representative-word-hooks";

/**
 * A word's tags and tier from word_frequency_tags.json (anchor and sample
 * words), for a word popover. Asked for when the popover opens, so the row
 * keeps its height until they arrive: a popover that changes height after
 * opening jumps to a new spot.
 */
export const WordFrequencyTags = ({
  word,
  maxVisible = 2,
  className = "pb-2 justify-center",
}: {
  word: string;
  maxVisible?: number;
  /** The badges' row; centered under the word by default. */
  className?: string;
}) => {
  const found = useWordTags(word);
  const rowClassName = cn("min-h-10", className);
  if (found == null) return <div aria-hidden className={rowClassName} />;
  return (
    <WordTagBadges
      entry={toTagsWordEntry(word, found.tags, found.tier)}
      isName={found.tags.includes("name")}
      maxVisible={maxVisible}
      className={cn("animate-fade-in-fast", rowClassName)}
    />
  );
};
