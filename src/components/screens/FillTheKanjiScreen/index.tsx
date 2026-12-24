import { lazy, Suspense } from "react";
import { PageErrorBoundary } from "@/components/error";
import { PageLoadingFallback } from "@/components/dependent/site-wide/PageLoadingFallback";

const LazyFillTheKanjiScreen = lazy(() => import("./FillTheKanjiScreen"));

const FillTheKanjiScreen = () => {
  return (
    <PageErrorBoundary>
      <Suspense fallback={<PageLoadingFallback />}>
        <LazyFillTheKanjiScreen />
      </Suspense>
    </PageErrorBoundary>
  );
};

export { FillTheKanjiScreen };
