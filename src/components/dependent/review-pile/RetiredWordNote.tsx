import { useState, type ReactNode } from "react";
import { ArrowLeftRight, History, Loader2 } from "lucide-react";
import { DialogActions } from "@/components/common/DialogActions";
import { NoteCard, NoteRow } from "@/components/common/NoteCard";
import { NoticeAction } from "@/components/common/UserNotice";
import type { ActionStatus } from "@/components/dependent/account/action-status";
import { Dialog } from "@/components/ui/dialog";
import { PracticeButton } from "@/components/ui/practice-button";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { copyForCode } from "@/lib/engine/engine-copy";
import type { RetiredWord } from "@/lib/engine/retired-words";
import {
  copyForAddError,
  pileWordsLabel,
  type PileWords,
} from "@/lib/engine/use-review-pile-add";
import { useEngineApi } from "@/lib/engine/use-engine-query";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/** Japanese text in the kanji font, bold. */
const Ja = ({ children }: { children: ReactNode }) => (
  <strong lang="ja" className="kanji-font">
    {children}
  </strong>
);

/** "高価" or "高価 and 最高". */
const WordList = ({ words }: { words: string[] }) => (
  <>
    {words.map((word, i) => (
      <span key={word}>
        {i > 0 && " and "}
        <Ja>{word}</Ja>
      </span>
    ))}
  </>
);

/** The confirmation inside the dialog; it owns the remove and add calls. */
const ConfirmSwitch = ({
  kanji,
  newWords,
  onCancel,
  onSwitched,
}: {
  kanji: string;
  newWords: PileWords;
  onCancel: () => void;
  onSwitched: () => void;
}) => {
  const api = useEngineApi();
  const [action, setAction] = useState<ActionStatus>({ kind: "idle" });
  const busy = action.kind === "busy";

  // A pile item's words can't change, so switching is a remove and a fresh
  // add with the kanji's current anchor words.
  const switchWords = async () => {
    if (!api || busy) return;
    setAction({ kind: "busy" });
    const removed = await api.reviews.pile.remove(kanji);
    if (!removed.ok) {
      setAction({ kind: "error", message: copyForCode(removed.error.code) });
      return;
    }
    const added = await api.reviews.pile.add({
      kanji,
      word: newWords.word,
      ...(newWords.secondaryWord
        ? { secondaryWord: newWords.secondaryWord }
        : {}),
    });
    if (!added.ok) {
      setAction({
        kind: "error",
        message: `${kanji} was removed from your review pile, but adding it back didn't work: ${copyForAddError(added.error)} Add it again from its kanji page.`,
      });
      return;
    }
    setAction({ kind: "idle" });
    onSwitched();
  };

  return (
    <div className="flex flex-col gap-5 px-2 pt-2 text-left">
      <div className="flex flex-col gap-2 text-sm">
        <p>
          This deletes the review history of every card of <Ja>{kanji}</Ja> and
          adds it back with <Ja>{pileWordsLabel(newWords)}</Ja>. Its cards start
          over as new and are due right away.
        </p>
        <p className="font-bold">You can&apos;t undo this.</p>
      </div>
      {action.kind === "error" && (
        <p role="alert" className={cn("text-sm", cnWarningText)}>
          {action.message}
        </p>
      )}
      <DialogActions>
        <PracticeButton variant="ghost" disabled={busy} onClick={onCancel}>
          Cancel
        </PracticeButton>
        <PracticeButton
          variant="danger"
          disabled={!api || busy}
          onClick={() => void switchWords()}
        >
          {busy && <Loader2 className="animate-spin" />}
          Switch words
        </PracticeButton>
      </DialogActions>
    </div>
  );
};

/** "switch to the new words" inside a note, and the dialog that asks first. */
const SwitchWordsAction = ({
  kanji,
  newWords,
  disabled,
  children,
  onSwitched,
}: {
  kanji: string;
  newWords: PileWords;
  disabled: boolean;
  children: ReactNode;
  onSwitched: () => void;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <NoticeAction disabled={disabled} onClick={() => setOpen(true)}>
        {children}
      </NoticeAction>
      <Dialog open={open} onOpenChange={setOpen}>
        <ScrollableDialogContent
          size="md"
          title={`Switch ${kanji} to its new anchor words?`}
          description={`Switching deletes the review history of ${kanji}`}
          titleClassName="text-left"
        >
          <ConfirmSwitch
            kanji={kanji}
            newWords={newWords}
            onCancel={() => setOpen(false)}
            onSwitched={() => {
              setOpen(false);
              onSwitched();
            }}
          />
        </ScrollableDialogContent>
      </Dialog>
    </>
  );
};

/**
 * Why a review-pile kanji asks about words the site no longer uses for it,
 * and the way to its new anchor words (a fresh start for all its cards).
 * `retired` lists the item's retired words, all of the same kanji.
 *
 * - `review`: on a review card that grades as usual.
 * - `no-reading`: on a reading card that can't be checked (Skip is beside it).
 * - `progress`: in the kanji drawer's Your progress.
 */
export const RetiredWordNote = ({
  retired,
  variant,
  disabled = false,
  onSwitched = () => {},
  className,
}: {
  retired: RetiredWord[];
  variant: "review" | "no-reading" | "progress";
  /** Writes are blocked right now: the switch action is disabled. */
  disabled?: boolean;
  /** After a switch (a review moves on to the next card). */
  onSwitched?: () => void;
  className?: string;
}) => {
  const [{ kanji, newWords }] = retired;
  const words = retired.map(({ word }) => word);
  const several = words.length > 1;

  const switchAction = (label: ReactNode) =>
    newWords && (
      <SwitchWordsAction
        kanji={kanji}
        newWords={newWords}
        disabled={disabled}
        onSwitched={onSwitched}
      >
        {label}
      </SwitchWordsAction>
    );

  return (
    <NoteCard title="Anchor word update" className={className}>
      <NoteRow icon={History}>
        <WordList words={words} />{" "}
        {several ? "are no longer anchor words" : "is no longer an anchor word"}{" "}
        of <Ja>{kanji}</Ja>
        {variant === "no-reading"
          ? ", and we no longer have its reading, so this card can't be checked."
          : "."}
        {newWords && (
          <>
            {" "}
            Its anchor words are now <Ja>{pileWordsLabel(newWords)}</Ja>.
          </>
        )}
      </NoteRow>
      {variant === "review" && (
        <NoteRow icon={ArrowLeftRight}>
          {newWords ? (
            <>
              You can keep reviewing it, or{" "}
              {switchAction("switch to the new words")}. Switching starts all of{" "}
              <Ja>{kanji}</Ja>&apos;s cards over.
            </>
          ) : (
            "You can keep reviewing it."
          )}
        </NoteRow>
      )}
      {variant === "no-reading" && (
        <NoteRow icon={ArrowLeftRight}>
          {newWords && (
            <>
              {switchAction("Switch to the new words")} to keep reviewing{" "}
              <Ja>{kanji}</Ja>. All of its cards start over.{" "}
            </>
          )}
          Skip leaves this card due for later.
        </NoteRow>
      )}
      {variant === "progress" && newWords && (
        <NoteRow icon={ArrowLeftRight}>
          Its cards still ask about the {several ? "old words" : "old word"}.{" "}
          {switchAction("Switch to the new words")} to review those instead. All
          of <Ja>{kanji}</Ja>&apos;s cards start over.
        </NoteRow>
      )}
    </NoteCard>
  );
};
