import { ReactNode, useState, type ComponentProps } from "react";
import { DottedSeparator } from "@/components/ui/dotted-separator";
import { ExternalTextLink } from "@/components/common/ExternalTextLink";
import { GlobalKanjiLink } from "@/components/dependent/routing/global-links";
import {
  cnKanjiKeywordTile,
  KanjiKeywordTile,
  KanjiKeywordTileContent,
} from "@/components/common/KanjiKeywordTile";
import { VocabActions as WordActionIcons } from "@/components/common/VocabActions";
import { SeeMore as ExpandableGloss } from "@/components/common/SeeMore";
import { vocabExternalLinks } from "@/lib/external-links";
import { useAiExplainSettings } from "@/hooks/use-ai-explain";
import { isAiToolReady } from "@/lib/ai-explain/preferences";
import { openWordExplain } from "@/lib/ai-explain/word-explain-dialog";
import { useCurrentOwner } from "@/lib/engine/content-owner";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { useIndonesianGloss } from "@/providers/indonesian-word-meanings-hooks";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";

const DetailsButton = ({
  onClick,
  children,
  ...props
}: ComponentProps<"button">) => (
  <button
    type="button"
    className={cn(cnDottedUnderlineTrigger, "text-xs text-foreground")}
    onClick={onClick}
    {...props}
  >
    {children}
  </button>
);

/**
 * "⚓️ View Details · ✨ AI Explain" on its own line at the bottom of the
 * popover: the first for an anchor word, the second when AI study tools
 * are set up. Nothing when neither applies.
 */
const WordDetailsRow = ({
  word,
  english,
  anchorKanji,
  onOpenModal,
}: {
  word: string;
  english?: string;
} & Pick<VocabPopoverContentProps, "anchorKanji" | "onOpenModal">) => {
  const [settings] = useAiExplainSettings();
  const owner = useCurrentOwner();
  // Nobody's saved answers show until the owner is known.
  const showAiExplain =
    owner.status === "known" && isAiToolReady(settings, "vocab");
  if (!anchorKanji && !showAiExplain) return null;
  return (
    <>
      <DottedSeparator />
      <div className="flex items-center justify-center gap-1.5 pt-3 pb-2">
        {anchorKanji && (
          <DetailsButton
            aria-label={`View Details: anchor word of ${anchorKanji}`}
            onClick={() =>
              onOpenModal({ kind: "anchor-details", kanji: anchorKanji })
            }
          >
            ⚓️ View Details
          </DetailsButton>
        )}
        {anchorKanji && showAiExplain && (
          <span aria-hidden className="text-xs text-muted-foreground">
            ·
          </span>
        )}
        {showAiExplain && (
          <DetailsButton onClick={() => openWordExplain(word, english)}>
            ✨ AI Explain
          </DetailsButton>
        )}
      </div>
    </>
  );
};

/** One kanji in a game's popover: a boxed tile that opens its info modal. */
const KanjiInfoTile = ({
  kanji,
  keyword,
  onOpenModal,
}: VocabPopoverContentProps["wordKanjis"][number] &
  Pick<VocabPopoverContentProps, "onOpenModal">) => (
  <button
    type="button"
    className={cn(cnKanjiKeywordTile, "group")}
    aria-label={`More about ${kanji}: ${keyword}`}
    onClick={() => onOpenModal({ kind: "kanji-info", kanji, keyword })}
  >
    <KanjiKeywordTileContent kanji={kanji} boxed />
  </button>
);

/** What a tap on a kanji does: `KanjiInfoTile`'s modal, nothing, or a link. */
type WordKanjiMode = "modal" | "plain" | "link";

/** Each kanji in the word with its keyword. */
const WordKanjiLinks = ({
  wordKanjis,
  mode,
  onOpenModal,
}: { mode: WordKanjiMode } & Pick<
  VocabPopoverContentProps,
  "wordKanjis" | "onOpenModal"
>) => {
  if (wordKanjis.length === 0) return null;

  if (mode === "modal") {
    return (
      <div className="flex flex-wrap justify-center px-1 pt-3 pb-4 gap-x-2 gap-y-5">
        {wordKanjis.map(({ kanji, keyword }) => (
          <KanjiInfoTile
            key={kanji}
            kanji={kanji}
            keyword={keyword}
            onOpenModal={onOpenModal}
          />
        ))}
      </div>
    );
  }

  if (mode === "plain") {
    return (
      <div className="flex flex-wrap justify-center px-1 pt-3 pb-4 gap-x-2 gap-y-5">
        {wordKanjis.map(({ kanji }) => (
          <KanjiKeywordTile kanji={kanji} key={kanji} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center p-1">
      {wordKanjis.map(({ kanji, keyword }) => (
        <GlobalKanjiLink kanji={kanji} keyword={keyword} key={kanji} />
      ))}
    </div>
  );
};

/** Stands in for the reading and meaning while the vocab data loads. */
const GlossSkeleton = () => (
  <div
    role="status"
    aria-label="Loading meaning"
    className="flex flex-col items-center gap-1.5 py-1"
  >
    <div className="w-3/4 h-3 rounded-full bg-muted animate-pulse" />
    <div className="w-1/2 h-3 rounded-full bg-muted animate-pulse" />
    <p className="pt-0.5 text-[10px] text-muted-foreground">
      読み込み中 · Loading…
    </p>
  </div>
);

/** What the popover can open: a kanji's anchor words, or a game's kanji info. */
export type VocabModal =
  | { kind: "anchor-details"; kanji: string }
  | { kind: "kanji-info"; kanji: string; keyword: string };

export interface VocabPopoverContentProps {
  word: string;
  kana?: string;
  wordKanjis: { kanji: string; keyword: string }[];
  /** The English gloss; the Indonesian one replaces it when preferred. */
  definition?: string;
  optionalSection?: ReactNode;
  /** The meaning is still on its way; show a skeleton in its place. */
  definitionLoading?: boolean;
  /**
   * Inside a game: the kanji open a modal instead of being links, and there
   * is no "Explore in the wild" list, so a player stays in the game. Inside
   * the game's own modals (PopoverActionsContext off) the kanji are plain
   * tiles, so modals don't pile up.
   */
  inPractice?: boolean;
  /** Put before the reading in the gloss line, e.g. ⚓⚓ for a main anchor word. */
  readingPrefix?: string;
  /** The kanji the word is an anchor word of: shows "⚓️ View Details". */
  anchorKanji?: string;
  onOpenModal: (modal: VocabModal) => void;
}

export const VocabPopoverContent = ({
  word,
  kana,
  wordKanjis,
  definition: englishDefinition,
  optionalSection,
  definitionLoading: englishLoading = false,
  inPractice: inPracticeProp = false,
  readingPrefix,
  anchorKanji,
  onOpenModal,
}: VocabPopoverContentProps) => {
  const popoverActions = usePopoverActions();
  const inPractice = inPracticeProp || !popoverActions;
  const kanjiMode = !popoverActions ? "plain" : inPractice ? "modal" : "link";
  // "Prefer Indonesian vocabulary glosses": the Indonesian gloss, when the
  // word has one, stands in for the English one in every word popover.
  const indonesianGloss = useIndonesianGloss(word);
  const definition = indonesianGloss ?? englishDefinition;
  const definitionLoading = englishLoading && indonesianGloss == null;
  const [showAllLinks, setShowAllLinks] = useState(false);
  const maxLinks = 6;
  const canSeeAllLinks = vocabExternalLinks.length <= maxLinks;
  const visibleLinks =
    canSeeAllLinks || showAllLinks
      ? vocabExternalLinks
      : vocabExternalLinks.slice(0, maxLinks);

  return (
    <div className="p-2 w-72">
      <WordKanjiLinks
        wordKanjis={wordKanjis}
        mode={kanjiMode}
        onOpenModal={onOpenModal}
      />

      {(definition || optionalSection || definitionLoading) && (
        // optionalSection (e.g. frequency tags) can render nothing: then the
        // block is empty, and it hides with its separator so two separators
        // don't stack.
        <div className="[&:has(>[data-gloss]:empty)]:hidden">
          <DottedSeparator />
          <div data-gloss className="my-2">
            {optionalSection}
            {definitionLoading && <GlossSkeleton />}
            {definition && (
              <div className="animate-fade-in-fast">
                <ExpandableGloss
                  definition={`${readingPrefix ? `${readingPrefix} ` : ""}${kana ?? ""} ${kana ? "・" : ""} ${definition}`}
                  maxLen={120}
                />
              </div>
            )}
          </div>
        </div>
      )}
      <DottedSeparator />
      <WordActionIcons kana={kana ?? ""} word={word} />

      {!inPractice && (
        <>
          <div className="flex flex-wrap justify-center pt-2 text-xs font-bold">
            🧐 Explore {word} in the wild ↓
          </div>
          <div className="flex flex-wrap justify-center px-2 pb-2 text-xs">
            {visibleLinks.map((item) => (
              <ExternalTextLink
                key={item.name}
                href={item.url(word)}
                text={item.name}
              />
            ))}
            {!canSeeAllLinks && (
              <button
                className="px-1 py-1 mx-1 font-bold underline rounded-lg hover:bg-neon-accent hover:text-black"
                onClick={() => {
                  setShowAllLinks((prev) => !prev);
                }}
              >
                {showAllLinks ? <>See less</> : <>See more</>}
              </button>
            )}
          </div>
        </>
      )}
      <WordDetailsRow
        word={word}
        english={englishDefinition}
        anchorKanji={anchorKanji}
        onOpenModal={onOpenModal}
      />
    </div>
  );
};
