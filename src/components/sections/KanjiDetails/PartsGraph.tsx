import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { TextActionButton } from "@/components/common/AiActionButtons";
import {
  GlyphGraphModal,
  LazyGlyphGraphPanel,
} from "@/components/common/GlyphGraphModal";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";

/**
 * The parts graph, starting as User Preferences → Kanji Parts Breakdown says,
 * with "Expand view" that opens it in the card's bigger parts graph modal.
 */
export const PartsGraph = ({ kanji }: { kanji: string }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const keyword = useGetKanjiInfoFn()?.(kanji)?.keyword ?? "";
  return (
    <>
      <LazyGlyphGraphPanel
        kanji={kanji}
        details="GlyphGraphPanel in PartsGraph"
        footer={
          <TextActionButton
            icon={<Maximize2 size={14} />}
            onClick={() => setModalOpen(true)}
          >
            Expand view
          </TextActionButton>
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
