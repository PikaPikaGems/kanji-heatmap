import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { cn } from "@/lib/utils";

/**
 * One reading of a kanji. A reading the jōyō table (常用漢字表) lists for the
 * kanji keeps the badge's solid border; any other reading's is dashed. An
 * onyomi that the phonetic component gives (間 → カン from 門) gets a thicker
 * lime border, the lime of the sound hint in the kanji drawer.
 */
export const KanjiReadingBadge = ({
  kana,
  official,
  phonetic = false,
  className,
}: {
  kana: string;
  official: boolean;
  phonetic?: boolean;
  className?: string;
}) => (
  <RomajiBadge
    kana={kana}
    dimAfterDot
    dim={!official}
    className={cn(
      className,
      !official && "border-dashed",
      phonetic && "border-2 border-lime-500 dark:border-lime-400"
    )}
  />
);
