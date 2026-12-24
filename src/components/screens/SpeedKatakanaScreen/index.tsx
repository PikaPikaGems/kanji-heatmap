import { lazy, Suspense } from "react";
import { PageErrorBoundary } from "@/components/error";
import { PageLoadingFallback } from "@/components/dependent/site-wide/PageLoadingFallback";

const LazySpeedKatakanaScreen = lazy(() => import("./SpeedKatakanaScreen"));

const SpeedKatakanaScreen = () => {
  return (
    <PageErrorBoundary>
      <Suspense fallback={<PageLoadingFallback />}>
        <LazySpeedKatakanaScreen />
      </Suspense>
    </PageErrorBoundary>
  );
};

export { SpeedKatakanaScreen };
