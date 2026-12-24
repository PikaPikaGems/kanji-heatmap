import { lazy, Suspense } from "react";
import { PageErrorBoundary } from "@/components/error";
import { PageLoadingFallback } from "@/components/dependent/site-wide/PageLoadingFallback";

const LazyReadingMastery = lazy(() => import("./ReadingMastery"));
const LazyReadingMastery2 = lazy(() => import("./ReadingMastery2"));
const LazyWritingMastery = lazy(() => import("./WritingMastery"));

const ReadingMasteryScreen = () => (
  <PageErrorBoundary>
    <Suspense fallback={<PageLoadingFallback />}>
      <LazyReadingMastery />
    </Suspense>
  </PageErrorBoundary>
);

const ReadingMastery2Screen = () => (
  <PageErrorBoundary>
    <Suspense fallback={<PageLoadingFallback />}>
      <LazyReadingMastery2 />
    </Suspense>
  </PageErrorBoundary>
);

const WritingMasteryScreen = () => (
  <PageErrorBoundary>
    <Suspense fallback={<PageLoadingFallback />}>
      <LazyWritingMastery />
    </Suspense>
  </PageErrorBoundary>
);

export { ReadingMasteryScreen, ReadingMastery2Screen, WritingMasteryScreen };
