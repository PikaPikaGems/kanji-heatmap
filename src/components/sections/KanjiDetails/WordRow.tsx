import { useState } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { ExampleWordPopover } from "@/components/common/ExampleWordPopover";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { SpeakButton } from "@/components/common/SpeakButton";
import { DictionaryButtons } from "@/components/common/DictionaryButtons";
import { CommonWordEntry, splitList } from "@/lib/sample-vocabulary";
import { WordTagBadges } from "./WordTagBadges";
import { usePreferIndonesianGlosses } from "@/hooks/use-prefer-indonesian-glosses";
import { useIndonesianGloss } from "@/providers/indonesian-word-meanings-hooks";

const TRANSLATION_MAX_LEN = 60;

/** Long translations are cut to "<text>..." and expand on click. */
const Translation = ({ text }: { text: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (text.length <= TRANSLATION_MAX_LEN) {
    return <span className="text-xs font-bold">{text}</span>;
  }

  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      className="px-1 text-xs font-bold text-center rounded-md cursor-pointer hover:bg-neon-accent hover:text-black"
      onClick={() => setIsExpanded((prev) => !prev)}
    >
      {isExpanded ? text : `${text.slice(0, TRANSLATION_MAX_LEN).trimEnd()}...`}
    </button>
  );
};

/** The word's Indonesian gloss, or "-" when it has none. */
const IndonesianGlossCell = ({ word }: { word: string }) => {
  const gloss = useIndonesianGloss(word);
  return (
    <TableCell className="text-center">
      <div className="w-48 mx-auto">
        {gloss ? <Translation text={gloss} /> : "-"}
      </div>
    </TableCell>
  );
};

/** For another spelling of a word the kanji's Textbook Vocabulary has. */
const SameWordNote = ({ word }: { word: string }) => (
  <p className="mt-1.5 text-xs text-center text-muted-foreground">
    Same word as <span className="kanji-font">{word}</span>
  </p>
);

export const WordRow = ({ entry }: { entry: CommonWordEntry }) => {
  const readings = splitList(entry.r);
  const [preferIndonesian] = usePreferIndonesianGlosses();

  return (
    <>
      <TableRow className="animate-fade-in">
        <TableCell className="w-12">
          <SpeakButton iconType="headphones" word={entry.w} />
        </TableCell>
        <TableCell className="text-base kanji-font w-fit">
          <ExampleWordPopover
            word={entry.w}
            readingOverride={
              readings.length > 0 ? readings.join(" ・ ") : undefined
            }
            wordTranslationOverride={entry.e}
            optionalSection={
              <>
                <WordTagBadges
                  entry={entry}
                  maxVisible={2}
                  className="justify-center"
                />
                {entry.same_as && <SameWordNote word={entry.same_as} />}
              </>
            }
          />
        </TableCell>
        <TableCell className="text-base kanji-font w-fit">
          {readings.length > 0 ? (
            <div className="flex flex-wrap justify-center mx-auto min-w-48 max-w-80">
              {readings.map((r) => (
                <RomajiBadge key={r} kana={r} />
              ))}
            </div>
          ) : (
            "-"
          )}
        </TableCell>
        {preferIndonesian && <IndonesianGlossCell word={entry.w} />}
        <TableCell className="text-center">
          <div className="w-48 mx-auto">
            {entry.e && entry.e !== "-" ? <Translation text={entry.e} /> : "-"}
            {entry.same_as && <SameWordNote word={entry.same_as} />}
          </div>
        </TableCell>
        <TableCell className="gap-2 px-4 text-sm text-center text-muted-foreground">
          <div className="w-48 mx-auto">
            <WordTagBadges
              entry={entry}
              className="justify-center"
              showEmptyState
            />
          </div>
        </TableCell>
        <TableCell>
          <div className="flex items-center justify-center gap-1">
            <DictionaryButtons word={entry.w} />
          </div>
        </TableCell>
      </TableRow>
    </>
  );
};
