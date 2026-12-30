import { lazy, Suspense, useState } from "react";
import { Network } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/error";
import { SectionLoading } from "@/components/common/SectionLoading";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import type { GlyphGraphPanelOptions } from "./GlyphGraphPanel";

const GlyphGraphPanel = lazy(() => import("./GlyphGraphPanel"));

/**
 * The icon that opens a kanji's parts graph: filled (the primary variant),
 * so it stands out from the outline icons beside it.
 */
export const GlyphGraphIconButton = ({
  kanji,
  onClick,
}: {
  kanji: string;
  onClick: () => void;
}) => (
  <Button
    variant="default"
    size="iconXl"
    aria-label={`Parts graph of ${kanji}`}
    title="Parts graph"
    onClick={onClick}
  >
    <Network />
  </Button>
);

/**
 * The parts graph with its tabs and settings cog. Its script loads the first
 * time it shows.
 */
export const LazyGlyphGraphPanel = ({
  kanji,
  details,
  ...options
}: {
  kanji: string;
  /** Where it is, for the error report. */
  details: string;
} & GlyphGraphPanelOptions) => (
  <ErrorBoundary details={details}>
    <Suspense
      fallback={
        <SectionLoading label="Loading parts graph" delayed className="grow" />
      }
    >
      <GlyphGraphPanel kanji={kanji} {...options} />
    </Suspense>
  </ErrorBoundary>
);

/** A kanji's parts graph, in the same dialog as "More information". */
export const GlyphGraphModal = ({
  open,
  onOpenChange,
  kanji,
  keyword,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kanji: string;
  keyword: string;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <ScrollableDialogContent
      size="wide"
      title={<KanjiKeywordTitle kanji={kanji} keyword={keyword} />}
      description={`Parts graph of ${kanji}`}
      // The panel scrolls its graph itself, between its tabs and its cog.
      scrollBody={false}
      // As tall while the graph loads as with it, so the modal doesn't jump.
      bodyClassName="min-h-[min(31.5rem,75dvh)] px-3 pb-3 sm:min-h-[min(36rem,75dvh)] sm:px-6 sm:pb-4"
    >
      {open && (
        <LazyGlyphGraphPanel
          kanji={kanji}
          details="GlyphGraphPanel in GlyphGraphModal"
        />
      )}
    </ScrollableDialogContent>
  </Dialog>
);

/** The icon and the modal it opens, for a place with no other overlays. */
export const GlyphGraphButton = ({ kanji }: { kanji: string }) => {
  const [open, setOpen] = useState(false);
  const getKanjiInfo = useGetKanjiInfoFn();
  const keyword = getKanjiInfo?.(kanji)?.keyword ?? "";
  return (
    <>
      <GlyphGraphIconButton kanji={kanji} onClick={() => setOpen(true)} />
      <GlyphGraphModal
        open={open}
        onOpenChange={setOpen}
        kanji={kanji}
        keyword={keyword}
      />
    </>
  );
};
