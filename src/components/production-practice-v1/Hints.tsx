import { useState } from "react";
import { TextActionButton } from "@/components/common/AiActionButtons";
import { GenericPopover } from "@/components/common/GenericPopover";
import { SpeakButton } from "@/components/common/SpeakButton";
import type { PracticeWord } from "@/components/shared-practice";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { useWordsWithKanji } from "@/providers/kanji-representative-word-hooks";
import { Cloze } from "./ClozeWord";
import { promptWords } from "./prompt-words";
import type { PracticeItem } from "./types";

type HintEntry = Pick<PracticeWord, "word" | "englishGloss">;

/** "1. to teach; to instruct 2. to tell" → ["to teach; to instruct", "to tell"]. */
const splitMeanings = (gloss: string) =>
  gloss
    .split(/\s*\d+\.\s+/)
    .map((meaning) => meaning.trim())
    .filter(Boolean);

/** One word's hint: its cloze and speak button, then its meanings. */
const WordHint = ({
  word,
  kanji,
  gloss,
}: {
  word: string;
  kanji: string;
  gloss: string;
}) => {
  const meanings = splitMeanings(gloss);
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
      {meanings.length > 1 ? (
        <ol className="flex flex-col gap-1 pl-4 text-xs font-bold list-decimal marker:text-muted-foreground">
          {meanings.map((meaning) => (
            <li key={meaning} className="pl-0.5 text-pretty">
              {meaning}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs font-bold text-pretty">{meanings[0] ?? gloss}</p>
      )}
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

/** "View all hints": every word that has the kanji. */
const AllHintsModal = ({
  open,
  onOpenChange,
  words,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  words: HintEntry[];
  item: PracticeItem;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <ScrollableDialogContent
      size="md"
      title={`All hints (${words.length})`}
      description="Every word that has the missing kanji"
      bodyClassName="px-6"
      // The game's window-level keys (Enter / Space submit, "?" is Forgot)
      // must not play the card behind the modal.
      onKeyDown={(e) => e.stopPropagation()}
    >
      <HintList words={words} item={item} />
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
  const allWords: HintEntry[] = [
    ...cardWords,
    ...(related ?? []).filter(
      ({ word }) => !cardWords.some((cardWord) => cardWord.word === word)
    ),
  ];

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
            View hints{related && ` (${allWords.length})`}
          </button>
        }
        contentClassName="w-80 max-w-[calc(100vw-1.5rem)] p-2 text-left"
        content={
          <div className="flex flex-col gap-3 p-2">
            <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">
              Hints
            </p>
            <HintList words={cardWords} item={item} />
            {allWords.length > cardWords.length && (
              <TextActionButton
                className="self-center mt-1 text-xs"
                onClick={() => setView("all")}
              >
                View all hints ({allWords.length})
              </TextActionButton>
            )}
          </div>
        }
      />
      <AllHintsModal
        open={view === "all"}
        onOpenChange={(open) => setView(open ? "all" : "closed")}
        words={allWords}
        item={item}
      />
    </>
  );
};
