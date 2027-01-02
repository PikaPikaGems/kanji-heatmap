import { useRef, useState, type ReactNode } from "react";
import { TextActionButton } from "@/components/common/AiActionButtons";
import { GenericPopover } from "@/components/common/GenericPopover";
import { PagedList } from "@/components/common/PagedList";
import { SpeakButton } from "@/components/common/SpeakButton";
import { WordMeanings } from "@/components/common/WordMeanings";
import { WordFrequencyTags } from "@/components/sections/KanjiDetails/WordFrequencyTags";
import type { PracticeWord } from "@/components/shared-practice";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { useWordsWithKanji } from "@/providers/kanji-representative-word-hooks";
import { Cloze } from "./ClozeWord";
import { promptWords } from "./prompt-words";
import type { PracticeItem } from "./types";

const HINTS_PER_PAGE = 10;

type HintEntry = Pick<PracticeWord, "word" | "englishGloss">;

/** One word's hint: its cloze and speak button, its UK / Alt tags, its meanings. */
const WordHint = ({
  word,
  kanji,
  gloss,
}: {
  word: string;
  kanji: string;
  gloss: string;
}) => {
  return (
    <li className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xl kanji-font whitespace-nowrap" lang="ja">
          <Cloze
            word={word}
            kanji={kanji}
            revealed={false}
            blankClassName="rounded-md border-2"
          />
        </span>
        <SpeakButton word={word} iconType="volume-2" />
      </div>
      {/* The badges' own margin is pulled in, to line up with the text. */}
      <WordFrequencyTags word={word} group="spelling" className="-m-1" />
      <WordMeanings gloss={gloss} />
    </li>
  );
};

/**
 * Words with their hints, split by dotted lines. Each word is its cloze, never
 * the whole word: that would give the answer away.
 */
const HintList = ({
  words,
  item,
}: {
  words: HintEntry[];
  item: PracticeItem;
}) => (
  <ul className="flex flex-col text-left divide-y divide-dotted divide-foreground/30">
    {words.map(({ word, englishGloss }) => (
      <WordHint
        key={word}
        word={word}
        kanji={item.kanji}
        gloss={englishGloss || item.keyword}
      />
    ))}
  </ul>
);

const HintsHeading = ({ children }: { children: ReactNode }) => (
  <h3 className="text-[10px] font-bold tracking-widest text-left uppercase text-muted-foreground">
    {children}
  </h3>
);

/**
 * A heading over its words, 10 per page (子 has 65 other hints); nothing when
 * there are none.
 */
const HintSection = ({
  title,
  words,
  item,
}: {
  title: string;
  words: HintEntry[];
  item: PracticeItem;
}) => {
  const [page, setPage] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);

  if (words.length === 0) return null;

  const start = (page - 1) * HINTS_PER_PAGE;
  // The pager below the list would otherwise leave you at the new page's end.
  const goToPage = (next: number) => {
    setPage(next);
    sectionRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <section ref={sectionRef} className="flex flex-col gap-4">
      <HintsHeading>
        {title} ({words.length})
      </HintsHeading>
      <PagedList
        page={page}
        totalPages={Math.ceil(words.length / HINTS_PER_PAGE)}
        onPageChange={goToPage}
      >
        <HintList
          words={words.slice(start, start + HINTS_PER_PAGE)}
          item={item}
        />
      </PagedList>
    </section>
  );
};

/**
 * "View all hints": every word that has the kanji. Main hints are its own
 * anchor and sample words; other hints are other kanji's.
 */
const AllHintsModal = ({
  open,
  onOpenChange,
  mainWords,
  otherWords,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mainWords: HintEntry[];
  otherWords: HintEntry[];
  item: PracticeItem;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <ScrollableDialogContent
      size="md"
      title={`All hints (${mainWords.length + otherWords.length})`}
      description="Every word that has the missing kanji"
      bodyClassName="px-5 sm:px-6"
      // The game's window-level keys (Enter / Space submit, "?" is Forgot)
      // must not play the card behind the modal.
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col gap-8 pt-2">
        <HintSection title="Main hints" words={mainWords} item={item} />
        <HintSection title="Other hints" words={otherWords} item={item} />
      </div>
    </ScrollableDialogContent>
  </Dialog>
);

/**
 * "View hints (N)": the card's words with their speak buttons and English
 * meanings, in a popover so the pad stays high. "View all hints (N)" there
 * opens a modal with all N words: the card's, the kanji's sample words, then
 * other kanji's anchor and sample words that have it.
 */
export const Hints = ({ item }: { item: PracticeItem }) => {
  // The modal opens from the popover, so they are never open together.
  const [view, setView] = useState<"closed" | "popover" | "all">("closed");
  const cardWords = promptWords(item);
  // Null while loading (or if it failed): no counts, only the card's words.
  const related = useWordsWithKanji(item.kanji);
  // The card's words can differ from the kanji's current anchor words (review
  // pile), so they are left out of both lists and put first.
  const notOnCard = ({ word }: HintEntry) =>
    !cardWords.some((cardWord) => cardWord.word === word);
  const mainWords: HintEntry[] = [
    ...cardWords,
    ...(related?.own ?? []).filter(notOnCard),
  ];
  const otherWords = (related?.others ?? []).filter(notOnCard);
  const total = mainWords.length + otherWords.length;

  return (
    <>
      <GenericPopover
        open={view === "popover"}
        onOpenChange={(open) => setView(open ? "popover" : "closed")}
        trigger={
          <button
            type="button"
            className={cn(cnDottedUnderlineTrigger, "text-xs font-bold")}
          >
            View hints{related && ` (${total})`}
          </button>
        }
        contentClassName="w-80 max-w-[calc(100vw-1.5rem)] p-2 text-left"
        content={
          <div className="flex flex-col gap-3 p-2">
            <HintsHeading>Hints</HintsHeading>
            <HintList words={cardWords} item={item} />
            {total > cardWords.length && (
              <TextActionButton
                className="self-center mt-1 text-xs"
                onClick={() => setView("all")}
              >
                View all hints ({total})
              </TextActionButton>
            )}
          </div>
        }
      />
      <AllHintsModal
        open={view === "all"}
        onOpenChange={(open) => setView(open ? "all" : "closed")}
        mainWords={mainWords}
        otherWords={otherWords}
        item={item}
      />
    </>
  );
};
