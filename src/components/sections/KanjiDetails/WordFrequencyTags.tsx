import { cn } from "@/lib/utils";
import { WordTagBadges } from "@/components/sections/KanjiDetails/WordTagBadges";
import { toTagsWordEntry } from "@/lib/kanji/anchor-words";
import { useWordTags } from "@/providers/kanji-representative-word-hooks";

/**
 * A word's tags and tier from word_frequency_tags.json (anchor and sample
 * words), for a word popover. Nothing for a word the file doesn't have.
 * VocabPopover has already asked for them, so they are there when it opens.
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
  if (found == null) return null;
  // No wrapper: with no tags the badges render nothing, so a popover's
  // gloss block can tell it is empty.
  return (
    <WordTagBadges
      entry={toTagsWordEntry(word, found.tags, found.tier)}
      isName={found.tags.includes("name")}
      maxVisible={maxVisible}
      className={cn("animate-fade-in-fast", className)}
    />
  );
};
