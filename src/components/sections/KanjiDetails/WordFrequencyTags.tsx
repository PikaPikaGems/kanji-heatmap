import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { WordTagBadges } from "@/components/sections/KanjiDetails/WordTagBadges";
import { toTagsWordEntry } from "@/lib/kanji/anchor-words";
import { useWordTags } from "@/providers/kanji-representative-word-hooks";

/**
 * A word's tags and tier from word_frequency_tags.json (anchor and sample
 * words), for a word popover, or only its UK / Alt tags for the games
 * (`group="spelling"`). Nothing for a word the file doesn't have. Asked for
 * when it is shown.
 */
export const WordFrequencyTags = ({
  word,
  group,
  maxVisible = 2,
  className = "pb-2 justify-center",
}: {
  word: string;
  group?: ComponentProps<typeof WordTagBadges>["group"];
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
      group={group}
      maxVisible={maxVisible}
      className={cn("animate-fade-in-fast", className)}
    />
  );
};
