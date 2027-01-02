import { lazy, Suspense } from "react";
import { SectionLoading } from "@/components/common/SectionLoading";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { ErrorBoundary } from "@/components/error";
import { useAiExplainSettings } from "@/hooks/use-ai-explain";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import { isAiToolReady } from "@/lib/ai-explain/preferences";

const KanjiEssay = lazy(() => import("./KanjiEssay"));

/**
 * The kanji's essay, as the kanji drawer and the game's kanji modal show it.
 * Nothing while AI Study Tools can't write one.
 */
export const KanjiEssayAccordion = ({ kanji }: { kanji: string }) => {
  const [aiSettings] = useAiExplainSettings();
  const getInfo = useGetKanjiInfoFn();
  // The essay's address has the keyword in it, so wait for it.
  if (getInfo == null || !isAiToolReady(aiSettings, "kanjiEssay")) return null;

  return (
    <SimpleAccordion trigger="Kanji Essay">
      <ErrorBoundary details="KanjiEssayAccordion">
        <Suspense fallback={<SectionLoading />}>
          <KanjiEssay
            key={kanji}
            kanji={kanji}
            keyword={getInfo(kanji)?.keyword ?? ""}
          />
        </Suspense>
      </ErrorBoundary>
    </SimpleAccordion>
  );
};
