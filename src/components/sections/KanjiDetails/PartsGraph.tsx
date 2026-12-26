import { useState } from "react";
import { ExpandViewButton } from "@/components/common/ExpandViewButton";
import {
  GlyphGraphModal,
  LazyGlyphGraphPanel,
} from "@/components/common/GlyphGraphModal";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";

/**
 * The parts graph, starting as User Preferences → Kanji Parts Breakdown says,
 * with "Expand view" that opens it in the card's bigger parts graph modal. No
 * "Expand view" inside the game's kanji info modal (PopoverActionsContext off):
 * it would open a modal on top of that one.
 */
export const PartsGraph = ({ kanji }: { kanji: string }) => {
  const isInDrawer = usePopoverActions();
  const [modalOpen, setModalOpen] = useState(false);
  const keyword = useGetKanjiInfoFn()?.(kanji)?.keyword ?? "";
  return (
    <>
      <LazyGlyphGraphPanel
        kanji={kanji}
        details="GlyphGraphPanel in PartsGraph"
        footer={
          isInDrawer && <ExpandViewButton onClick={() => setModalOpen(true)} />
        }
      />
      <GlyphGraphModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        kanji={kanji}
        keyword={keyword}
      />
    </>
  );
};
