import { lazy, Suspense, useState, type ComponentProps } from "react";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  VocabPopoverContent,
  type VocabPopoverContentProps,
} from "@/components/common/VocabPopoverContent";
import {
  PopoverActionsContext,
  usePopoverActions,
} from "@/components/dependent/routing/popover-actions-context";
import { useSpeak } from "@/hooks/use-jp-speak";
import { readSpeakOnWordOpen } from "@/hooks/use-speak-on-word-open";
import { useAnchorWordKanji } from "@/providers/kanji-representative-word-hooks";

// Lazy: the modal's own words open this popover, so a plain import would be
// a cycle.
const AnchorWordDetailsModal = lazy(() =>
  import("@/components/sections/KanjiDetails/RepresentativeStudyWord").then(
    (m) => ({ default: m.AnchorWordDetailsModal })
  )
);

/** The popover and the anchor words modal are never open together. */
type VocabPopoverView = "closed" | "popover" | "anchor-details";

/**
 * A word's button (`trigger`) and the vocab popover it opens. Opening it also
 * says the word when "Say a word aloud when you open it" is on. For an anchor
 * word, the popover's "⚓️ View Details" opens its kanji's anchor words in a modal,
 * in its game form (nothing that leads elsewhere) for a word in a game.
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
  Omit<VocabPopoverContentProps, "anchorDetails"> & {
    /** False to leave out "⚓️ View Details" for an anchor word. */
    showAnchorDetails?: boolean;
  }) => {
  const { word, inPractice = false } = contentProps;
  const [view, setView] = useState<VocabPopoverView>("closed");
  // Stays true once opened, so the modal can animate out.
  const [modalMounted, setModalMounted] = useState(false);
  const speak = useSpeak(word);
  const popoverActions = usePopoverActions();
  const anchorKanji = useAnchorWordKanji(word);

  return (
    <>
      <GenericPopover
        open={view === "popover"}
        onOpenChange={(next) => {
          setView(next ? "popover" : "closed");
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
            anchorDetails={
              showAnchorDetails && anchorKanji
                ? {
                    kanji: anchorKanji,
                    onOpen: () => {
                      setModalMounted(true);
                      setView("anchor-details");
                    },
                  }
                : undefined
            }
          />
        }
      />
      {modalMounted && anchorKanji && (
        <PopoverActionsContext.Provider value={popoverActions && !inPractice}>
          <Suspense fallback={null}>
            <AnchorWordDetailsModal
              kanji={anchorKanji}
              word={word}
              open={view === "anchor-details"}
              onOpenChange={(open) =>
                setView(open ? "anchor-details" : "closed")
              }
            />
          </Suspense>
        </PopoverActionsContext.Provider>
      )}
    </>
  );
};
