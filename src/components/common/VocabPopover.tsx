import { lazy, Suspense, useState, type ComponentProps } from "react";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  VocabPopoverContent,
  type VocabPopoverContentProps,
} from "@/components/common/VocabPopoverContent";
import {
  PopoverActionsContext,
  ShowKanjiContext,
  type ShowKanji,
  usePopoverActions,
  useShowKanji,
} from "@/components/dependent/routing/popover-actions-context";
import { useSpeak } from "@/hooks/use-jp-speak";
import { readSpeakOnWordOpen } from "@/hooks/use-speak-on-word-open";
import { useIndonesianGloss } from "@/providers/indonesian-word-meanings-hooks";
import {
  useAnchorWordKanji,
  useWordTags,
} from "@/providers/kanji-representative-word-hooks";

// Lazy: the modals' own words open this popover, so plain imports would be
// cycles.
const AnchorWordDetailsModal = lazy(() =>
  import("@/components/sections/KanjiDetails/RepresentativeStudyWord").then(
    (m) => ({ default: m.AnchorWordDetailsModal })
  )
);

const KanjiRecallInfoModal = lazy(() =>
  import("@/components/shared-practice/KanjiRecallInfoModal").then((m) => ({
    default: m.KanjiRecallInfoModal,
  }))
);

/** What the popover opens: a kanji's anchor words, or a game's kanji info. */
type VocabModal =
  | { kind: "anchor-details"; kanji: string }
  | { kind: "kanji-info"; kanji: string; keyword: string };

/** The popover and the modal opened from it are never open together. */
type VocabPopoverView = {
  open: "none" | "popover" | "modal";
  /** The last modal opened; kept after closing, so it can animate out. */
  modal: VocabModal | null;
};

/**
 * A word's button (`trigger`) and the vocab popover it opens. Opening it also
 * says the word when "Say a word aloud when you open it" is on. For an anchor
 * word, the popover's "⚓️ View Details" opens its kanji's anchor words in a modal,
 * in its game form (nothing that leads elsewhere) for a word in a game. In a
 * game, each kanji in the popover opens the game's kanji info modal; from
 * inside a game's modal, it replaces that modal instead of stacking on it.
 */
export const VocabPopover = ({
  trigger,
  contentClassName,
  modal,
  focusOnOpen,
  showAnchorDetails = true,
  ...contentProps
}: Pick<
  ComponentProps<typeof GenericPopover>,
  "trigger" | "contentClassName" | "modal" | "focusOnOpen"
> &
  Omit<
    VocabPopoverContentProps,
    "anchorKanji" | "onOpenAnchorDetails" | "onShowKanji"
  > & {
    /** False to leave out "⚓️ View Details" for an anchor word. */
    showAnchorDetails?: boolean;
  }) => {
  const { word, inPractice = false } = contentProps;
  const [{ open, modal: openedModal }, setView] = useState<VocabPopoverView>({
    open: "none",
    modal: null,
  });
  const speak = useSpeak(word);
  const popoverActions = usePopoverActions();
  const anchorKanji = useAnchorWordKanji(word);
  // Asked for with the button, not when the popover opens: the popover's
  // content reads the same remembered answers, so it opens at its full height
  // instead of growing, and jumping to a new spot, right after.
  useWordTags(word);
  useIndonesianGloss(word);
  const showKanjiInModal = useShowKanji();
  const showKanji: ShowKanji = (kanji, keyword) => {
    if (showKanjiInModal == null) {
      setView({ open: "modal", modal: { kind: "kanji-info", kanji, keyword } });
      return;
    }
    setView((view) => ({ ...view, open: "none" }));
    showKanjiInModal(kanji, keyword);
  };
  const onModalOpenChange = (next: boolean) =>
    setView((view) => ({ ...view, open: next ? "modal" : "none" }));

  return (
    <>
      <GenericPopover
        open={open === "popover"}
        onOpenChange={(next) => {
          setView((view) => ({ ...view, open: next ? "popover" : "none" }));
          // Inside the tap: iPhone only lets a page speak from one.
          if (next && readSpeakOnWordOpen()) speak();
        }}
        trigger={trigger}
        contentClassName={contentClassName}
        modal={modal}
        focusOnOpen={focusOnOpen}
        content={
          <VocabPopoverContent
            {...contentProps}
            anchorKanji={
              showAnchorDetails ? (anchorKanji ?? undefined) : undefined
            }
            onOpenAnchorDetails={(kanji) =>
              setView({
                open: "modal",
                modal: { kind: "anchor-details", kanji },
              })
            }
            onShowKanji={showKanji}
          />
        }
      />
      {openedModal?.kind === "anchor-details" && (
        <PopoverActionsContext.Provider value={popoverActions && !inPractice}>
          <ShowKanjiContext.Provider value={showKanji}>
            <Suspense fallback={null}>
              <AnchorWordDetailsModal
                kanji={openedModal.kanji}
                word={word}
                open={open === "modal"}
                onOpenChange={onModalOpenChange}
              />
            </Suspense>
          </ShowKanjiContext.Provider>
        </PopoverActionsContext.Provider>
      )}
      {openedModal?.kind === "kanji-info" && (
        <Suspense fallback={null}>
          <KanjiRecallInfoModal
            kanji={openedModal.kanji}
            keyword={openedModal.keyword}
            open={open === "modal"}
            onOpenChange={onModalOpenChange}
          />
        </Suspense>
      )}
    </>
  );
};
