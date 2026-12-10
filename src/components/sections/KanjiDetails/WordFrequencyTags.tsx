import { WordTagBadges } from "@/components/sections/KanjiDetails/WordTagBadges";
import { toTagsWordEntry } from "@/lib/kanji/anchor-words";
import { useWordTags } from "@/providers/kanji-representative-word-hooks";

/**
 * A word's tags and tier from word_frequency_tags.json (anchor and sample
 * words), for a word popover. Nothing for a word the file doesn't have.
 * Asked for when the popover opens.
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
  return (
    <div className="animate-fade-in-fast">
      <WordTagBadges
        entry={toTagsWordEntry(word, found.tags, found.tier)}
        isName={found.tags.includes("name")}
        maxVisible={maxVisible}
        className={className}
      />
    </div>
  );
};
