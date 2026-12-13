import { lazy, Suspense, useState } from "react";
import { Network } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/error";
import { SectionLoading } from "@/components/common/SectionLoading";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";

const GlyphGraphPanel = lazy(() => import("./GlyphGraphPanel"));

/** The icon after a kanji's parts that opens its parts graph. */
export const GlyphGraphIconButton = ({
  kanji,
  onClick,
}: {
  kanji: string;
  onClick: () => void;
}) => (
  <Button
    variant="outline"
    size="iconXl"
    aria-label={`Parts graph of ${kanji}`}
    title="Parts graph"
    className="self-center animate-fade-in-fast"
    onClick={onClick}
  >
    <Network />
  </Button>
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
      className="max-w-2xl"
      title={<KanjiKeywordTitle kanji={kanji} keyword={keyword} />}
      description={`Parts graph of ${kanji}`}
      bodyClassName="px-6"
    >
      <ErrorBoundary details="GlyphGraphPanel in GlyphGraphModal">
        <Suspense fallback={<SectionLoading label="Loading parts graph" />}>
          {open && <GlyphGraphPanel kanji={kanji} />}
        </Suspense>
      </ErrorBoundary>
    </ScrollableDialogContent>
  </Dialog>
);

/** The icon and the modal it opens, for a place with no other overlays. */
export const GlyphGraphButton = ({
  kanji,
  keyword,
}: {
  kanji: string;
  keyword: string;
}) => {
  const [open, setOpen] = useState(false);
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
