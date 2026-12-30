import type { ReactNode } from "react";
import { UserNotice } from "@/components/common/UserNotice";
import { Keyboard } from "@/components/icons";
import {
  OTHER_WORDS_SHORTCUTS,
  TEXTBOOK_VOCABULARY_SHORTCUTS,
} from "@/components/sections/KanjiDetails/pagination-hooks";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { useSetOpenedParam } from "@/hooks/routing-hooks";
import { useChangeFont } from "@/hooks/use-change-font";
import { useCoarsePointer } from "@/hooks/use-coarse-pointer";
import { useSpeak } from "@/hooks/use-jp-speak";
import { useNextPrevKanji } from "@/hooks/use-next-prev-kanji";
import {
  closeKeyboardShortcuts,
  useKeyboardShortcutsDialog,
} from "@/lib/keyboard-shortcuts-dialog";
import { cnWarningText } from "@/lib/generic-cn";
import { GLOBAL_KEYBOARD_SHORTCUTS } from "@/lib/options/constants";

const Section = ({
  title,
  note,
  children,
}: {
  title: ReactNode;
  /** When the keys work, if not always. */
  note?: string;
  children: ReactNode;
}) => (
  <section>
    <h3 className="pb-1 text-xs font-extrabold tracking-widest uppercase border-b text-muted-foreground">
      {title}
    </h3>
    {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    <ul className="flex flex-col gap-1 mt-2">{children}</ul>
  </section>
);

const ShortcutRow = ({
  keys,
  text,
  onClick,
  disabled,
}: {
  keys: string[];
  text: ReactNode;
  /** Makes the row a button that does what the key does. */
  onClick?: () => void;
  disabled?: boolean;
}) => {
  const content = (
    <>
      <span>{text}</span>
      <span className="flex gap-1.5 shrink-0">
        {keys.map((key) => (
          <kbd
            key={key}
            className="min-w-7 px-2 py-0.5 text-center font-mono text-xs font-medium border rounded bg-muted"
          >
            {key}
          </kbd>
        ))}
      </span>
    </>
  );

  if (onClick == null) {
    return (
      <li className="flex items-center justify-between gap-4 px-2 py-1.5 text-sm">
        {content}
      </li>
    );
  }
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="flex items-center justify-between w-full gap-4 px-2 py-1.5 text-sm text-left rounded-md enabled:hover:bg-accent disabled:opacity-40"
      >
        {content}
      </button>
    </li>
  );
};

const ChangeFontRow = () => (
  <ShortcutRow
    keys={[GLOBAL_KEYBOARD_SHORTCUTS.nextFont]}
    text="Change font"
    onClick={useChangeFont()}
  />
);

/** Opened from a kanji: each row also does what its key does. */
const ThisKanjiSection = ({ kanji }: { kanji: string }) => {
  const speakKanji = useSpeak(kanji);
  const kanjis = useNextPrevKanji(kanji);
  const setOpenedKanji = useSetOpenedParam();

  const openKanji = (target: string | null | undefined) => {
    if (!target) return;
    closeKeyboardShortcuts();
    setOpenedKanji(target);
  };

  return (
    <Section
      title={
        <>
          This kanji · <span className="text-lg kanji-font">{kanji}</span>
        </>
      }
    >
      <ShortcutRow
        keys={["←"]}
        text="Previous kanji"
        disabled={!kanjis?.prev}
        onClick={() => openKanji(kanjis?.prev)}
      />
      <ShortcutRow
        keys={["→"]}
        text="Next kanji"
        disabled={!kanjis?.next}
        onClick={() => openKanji(kanjis?.next)}
      />
      <ShortcutRow keys={["!"]} text="Hear its reading" onClick={speakKanji} />
      <ChangeFontRow />
    </Section>
  );
};

/** Opened with no kanji (sidebar, page footers): its keys are only listed. */
const AnyKanjiSections = () => (
  <>
    <Section title="Anywhere">
      <ChangeFontRow />
    </Section>
    <Section title="Kanji drawer" note="While a kanji is open.">
      <ShortcutRow keys={["←"]} text="Previous kanji" />
      <ShortcutRow keys={["→"]} text="Next kanji" />
      <ShortcutRow keys={["!"]} text="Hear its reading" />
    </Section>
  </>
);

const TouchScreenNotice = () => {
  const isTouchScreen = useCoarsePointer();
  if (!isTouchScreen) return null;
  return (
    <UserNotice className={cnWarningText}>
      Keyboard shortcuts are not available on touch screens, unless you connect
      a keyboard.
    </UserNotice>
  );
};

/** The sidebar's and page footers' icon button for the dialog below. */
export const KeyboardShortcutsTrigger = ({
  onClick,
}: {
  onClick: () => void;
}) => (
  <Button
    variant="outline"
    size="iconXl"
    aria-label="Keyboard shortcuts"
    title="Keyboard Shortcuts"
    onClick={onClick}
  >
    <Keyboard className="w-[1.2rem] h-[1.2rem]" />
  </Button>
);

const KeyboardShortcutsBody = ({ kanji }: { kanji: string | null }) => (
  <div className="flex flex-col gap-6 pt-1 text-left">
    <TouchScreenNotice />
    {kanji ? <ThisKanjiSection kanji={kanji} /> : <AnyKanjiSections />}
    <Section
      title="Vocabulary pages"
      note="Previous and next page, while the section is open."
    >
      <ShortcutRow
        keys={[
          TEXTBOOK_VOCABULARY_SHORTCUTS.prev.label.toUpperCase(),
          TEXTBOOK_VOCABULARY_SHORTCUTS.next.label.toUpperCase(),
        ]}
        text="Textbook Vocabulary"
      />
      <ShortcutRow
        keys={[
          OTHER_WORDS_SHORTCUTS.prev.label,
          OTHER_WORDS_SHORTCUTS.next.label,
        ]}
        text="Other Words"
      />
    </Section>
    <Section title="Search box" note="While typing in the search box.">
      <ShortcutRow keys={["↑", "↓"]} text="Switch search type" />
      <ShortcutRow keys={["Esc"]} text="Clear the search" />
      <ShortcutRow
        keys={["!"]}
        text={
          <>
            Only 常用 readings, e.g. <span className="kanji-font">ある!</span>
          </>
        }
      />
    </Section>
    <Section
      title="Practice games"
      note="In Reading Mastery, Reading Practice and Extra Words, after you answer. In Fill in the Kanji, any time during a batch."
    >
      <ShortcutRow keys={["!"]} text="Hear the word or sentence" />
      <ShortcutRow keys={["@"]} text="Hear it slowly" />
    </Section>
  </div>
);

/** The app-wide shortcuts list; open it with `openKeyboardShortcuts()`. */
export const KeyboardShortcutsDialog = () => {
  const { open, kanji } = useKeyboardShortcutsDialog();
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) closeKeyboardShortcuts();
      }}
    >
      <ScrollableDialogContent
        size="md"
        title="Keyboard Shortcuts"
        description="Keyboard shortcuts for the kanji, its vocabulary, the search box and the practice games"
        titleClassName="text-left"
        bodyClassName="px-5 sm:px-6"
      >
        <KeyboardShortcutsBody kanji={kanji} />
      </ScrollableDialogContent>
    </Dialog>
  );
};
