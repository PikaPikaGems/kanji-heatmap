import { lazy, Suspense } from "react";
import { InfoIcon } from "lucide-react";
import { ErrorBoundary } from "@/components/error";
import { GenericPopover } from "@/components/common/GenericPopover";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import {
  useAnchorWordsForDetails,
  type LoadingAnchorWords,
} from "@/providers/kanji-representative-word-hooks";
import { AnchorWordsLoading } from "./AnchorWordsLoading";
import type { AnchorTab } from "./RepresentativeStudyWord";

// Lazy: the tabs' own words open a popover that opens this modal, so a plain
// import would be a cycle.
const AnchorWordTabs = lazy(() =>
  import("./RepresentativeStudyWord").then((m) => ({
    default: m.AnchorWordTabs,
  }))
);

export const WhatIsARepresentativeStudyWord = () => {
  return (
    <>
      <GenericPopover
        trigger={
          <span className={cnDottedUnderlineTrigger}>
            <strong>What is an Anchor Word? (Experimental)</strong>
            <InfoIcon size={14} />
          </span>
        }
        content={
          <div className="p-4 text-xs text-left w-72">
            <p className="py-2">
              An <strong>Anchor Word</strong> is a Japanese word chosen to
              create a strong, memorable connection between a kanji and one of
              its vocabulary words. Each kanji in Kanji Heatmap has a main
              Anchor Word, and many also have a secondary one, usually with
              another reading of the kanji. No word is used by two kanji.
            </p>
            <p className="py-2">
              Anchor Words are selected by {`Kanji Heatmap's`} algorithm, which
              is still experimental and being refined. As the algorithm
              improves, Anchor Words may change over time.
            </p>
          </div>
        }
      />
    </>
  );
};

/**
 * The same anchor words, roomier, in a modal. It opens at once: what is still
 * loading (the words' details, or this section's code) shows as placeholders
 * inside it.
 */
export const AnchorWordsModal = ({
  kanji,
  anchors,
  initialTab,
  open,
  onOpenChange,
}: {
  kanji: string;
  anchors: LoadingAnchorWords | "no-index";
  initialTab?: AnchorTab;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <ScrollableDialogContent
      // Loaded, it fills a phone's screen; it starts that tall, so it doesn't
      // grow as its content arrives.
      className="max-w-3xl max-sm:h-[96dvh]"
      title={
        <span className="flex items-baseline gap-3">
          <span className="text-3xl kanji-font" lang="ja">
            {kanji}
          </span>
          <span className="text-base font-bold">Anchor Words</span>
        </span>
      }
      description={`The anchor words of ${kanji}`}
      bodyClassName="sm:px-6"
    >
      <div className="space-y-3 text-left">
        {anchors === "no-index" ? (
          <AnchorWordsLoading inModal />
        ) : (
          <ErrorBoundary details="AnchorWordTabs in AnchorWordsModal">
            <Suspense
              fallback={
                <AnchorWordsLoading
                  inModal
                  word={
                    (initialTab === "secondary" && anchors.secondary
                      ? anchors.secondary
                      : anchors.main
                    ).word
                  }
                  hasTabs={anchors.secondary != null}
                />
              }
            >
              <AnchorWordTabs
                anchors={anchors}
                initialTab={initialTab}
                inModal
              />
            </Suspense>
          </ErrorBoundary>
        )}
        <div className="pt-6 pl-2">
          <WhatIsARepresentativeStudyWord />
        </div>
      </div>
    </ScrollableDialogContent>
  </Dialog>
);

/**
 * The anchor words modal from a vocab popover's "⚓️ View Details": the kanji's
 * anchor words, open on the tab of `word`.
 */
export const AnchorWordDetailsModal = ({
  kanji,
  word,
  open,
  onOpenChange,
}: {
  kanji: string;
  word: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const anchors = useAnchorWordsForDetails(kanji);
  if (!anchors) return null;
  return (
    <AnchorWordsModal
      kanji={kanji}
      anchors={anchors}
      initialTab={
        anchors !== "no-index" && anchors.main.word !== word
          ? "secondary"
          : "main"
      }
      open={open}
      onOpenChange={onOpenChange}
    />
  );
};
