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
  useShowAnchorDetails,
  useShowKanji,
} from "@/components/dependent/routing/popover-actions-context";
import { AnchorWordDetailsModal } from "@/components/sections/KanjiDetails/AnchorWordsModal";
import { useSpeak } from "@/hooks/use-jp-speak";
import { readSpeakOnWordOpen } from "@/hooks/use-speak-on-word-open";
import { useAnchorWordKanji } from "@/providers/kanji-representative-word-hooks";

// Lazy: the modal's own words open this popover, so a plain import would be
// a cycle.
const KanjiRecallInfoModal = lazy(() =>
  import("@/components/shared-practice/KanjiRecallInfoModal").then((m) => ({
    default: m.KanjiRecallInfoModal,
  }))
);

/**
 * The popover and the modals opened from it are never open together. What
 * each modal last showed is kept, so it can animate out, also while the other
 * one replaces it.
 */
type VocabPopoverView = {
  open: "none" | "popover" | "anchor-details" | "kanji-info";
  /** The kanji whose anchor words show. */
  anchorDetails: string | null;
  /** A game's kanji info, and whether it replaced the anchor words. */
  kanjiInfo: {
    kanji: string;
    keyword: string;
    fromAnchorDetails: boolean;
  } | null;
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
  const [{ open, anchorDetails, kanjiInfo }, setView] =
    useState<VocabPopoverView>({
      open: "none",
      anchorDetails: null,
      kanjiInfo: null,
    });
  // Closing one leaves the one that replaced it open.
  const openOrClose = (view: VocabPopoverView["open"]) => (next: boolean) =>
    setView((now) => {
      if (next) return { ...now, open: view };
      return now.open === view ? { ...now, open: "none" } : now;
    });
  const speak = useSpeak(word);
  const popoverActions = usePopoverActions();
  const anchorKanji = useAnchorWordKanji(word);
  const showKanjiInModal = useShowKanji();
  const showAnchorDetailsInModal = useShowAnchorDetails();
  const showKanji: ShowKanji = (kanji, keyword) => {
    if (showKanjiInModal == null) {
      setView((view) => ({
        ...view,
        open: "kanji-info",
        kanjiInfo: {
          kanji,
          keyword,
          fromAnchorDetails: view.open === "anchor-details",
        },
      }));
      return;
    }
    setView((view) => ({ ...view, open: "none" }));
    showKanjiInModal(kanji, keyword);
  };
  const openAnchorDetails = (kanji: string) => {
    if (showAnchorDetailsInModal == null) {
      setView((view) => ({
        ...view,
        open: "anchor-details",
        anchorDetails: kanji,
      }));
      return;
    }
    setView((view) => ({ ...view, open: "none" }));
    showAnchorDetailsInModal(kanji, word);
  };

  return (
    <>
      <GenericPopover
        open={open === "popover"}
        onOpenChange={(next) => {
          openOrClose("popover")(next);
          // Inside the tap: iPhone only lets a page speak from one.
          if (next && readSpeakOnWordOpen()) speak();
        }}
        trigger={trigger}
        contentClassName={contentClassName}
        // Taller than the space beside a word on most phones: scrolling there
        // cut off the bottom of the "View Details" row.
        whenTooTall="cover-trigger"
        modal={modal}
        focusOnOpen={focusOnOpen}
        content={
          <VocabPopoverContent
            {...contentProps}
            anchorKanji={
              showAnchorDetails ? (anchorKanji ?? undefined) : undefined
            }
            onOpenAnchorDetails={openAnchorDetails}
            onShowKanji={showKanji}
          />
        }
      />
      {anchorDetails != null && (
        <PopoverActionsContext.Provider value={popoverActions && !inPractice}>
          <ShowKanjiContext.Provider value={showKanji}>
            <AnchorWordDetailsModal
              kanji={anchorDetails}
              word={word}
              open={open === "anchor-details"}
              onOpenChange={openOrClose("anchor-details")}
            />
          </ShowKanjiContext.Provider>
        </PopoverActionsContext.Provider>
      )}
      {kanjiInfo != null && (
        <Suspense fallback={null}>
          <KanjiRecallInfoModal
            kanji={kanjiInfo.kanji}
            keyword={kanjiInfo.keyword}
            open={open === "kanji-info"}
            onOpenChange={openOrClose("kanji-info")}
            openedFrom={
              kanjiInfo.fromAnchorDetails && anchorDetails != null
                ? {
                    kanji: anchorDetails,
                    onBack: () => openOrClose("anchor-details")(true),
                  }
                : undefined
            }
          />
        </Suspense>
      )}
    </>
  );
};
