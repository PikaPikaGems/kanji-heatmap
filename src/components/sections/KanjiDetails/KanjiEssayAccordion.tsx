import { lazy, Suspense } from "react";
import { OwnedAiContent } from "@/components/common/OwnedAiContent";
import { SectionLoading } from "@/components/common/SectionLoading";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { ErrorBoundary } from "@/components/error";
import { useAiExplainSettings } from "@/hooks/use-ai-explain";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import { isAiToolReady } from "@/lib/ai-explain/preferences";

const AiKanjiEssay = lazy(() => import("./AiContent/AiKanjiEssay"));

/**
 * The user's AI essay about the kanji, as the kanji drawer and the game's kanji modal show it.
 * Nothing while AI Study Tools can't write one.
 */
export const KanjiEssayAccordion = ({ kanji }: { kanji: string }) => {
  const [aiSettings] = useAiExplainSettings();
  const getInfo = useGetKanjiInfoFn();
  // The prompt has the kanji's keyword and readings in it, so wait for them.
  if (getInfo == null || !isAiToolReady(aiSettings, "kanjiEssay")) return null;

  return (
    <SimpleAccordion trigger="AI Kanji Essay">
      <ErrorBoundary details="KanjiEssayAccordion">
        <Suspense fallback={<SectionLoading />}>
          {/* Waits for the owner, then swaps (and fades in) on login/logout. */}
          <OwnedAiContent>
            <AiKanjiEssay
              key={kanji}
              kanji={kanji}
              keyword={getInfo(kanji)?.keyword ?? ""}
            />
          </OwnedAiContent>
        </Suspense>
      </ErrorBoundary>
    </SimpleAccordion>
  );
};
