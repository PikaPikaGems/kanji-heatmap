import type { ReactNode } from "react";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { GLOBAL_KEYBOARD_SHORTCUTS } from "@/lib/options/constants";
import {
  OTHER_WORDS_SHORTCUTS,
  TEXTBOOK_VOCABULARY_SHORTCUTS,
} from "./pagination-hooks";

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

/** The keyboard shortcuts of the kanji drawer, the search box and listening in the practice games. */
export const KeyboardShortcutsDialogContent = ({
  kanji,
  prevKanji,
  nextKanji,
  onOpenKanji,
  onSpeak,
  onChangeFont,
}: {
  kanji: string;
  prevKanji?: string | null;
  nextKanji?: string | null;
  onOpenKanji: (kanji: string | null | undefined) => void;
  onSpeak: () => void;
  onChangeFont: () => void;
}) => (
  <ScrollableDialogContent
    size="md"
    title="Keyboard Shortcuts"
    description="Keyboard shortcuts for the kanji, its vocabulary, the search box and the practice games"
    titleClassName="text-left"
    bodyClassName="px-5 sm:px-6"
  >
    <div className="flex flex-col gap-6 pt-1 text-left">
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
          disabled={!prevKanji}
          onClick={() => onOpenKanji(prevKanji)}
        />
        <ShortcutRow
          keys={["→"]}
          text="Next kanji"
          disabled={!nextKanji}
          onClick={() => onOpenKanji(nextKanji)}
        />
        <ShortcutRow keys={["!"]} text="Hear its reading" onClick={onSpeak} />
        <ShortcutRow
          keys={[GLOBAL_KEYBOARD_SHORTCUTS.nextFont]}
          text="Change font"
          onClick={onChangeFont}
        />
      </Section>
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
  </ScrollableDialogContent>
);
