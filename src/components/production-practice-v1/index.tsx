import { lazy, Suspense } from "react";
import { PageErrorBoundary } from "@/components/error";
import { PageLoadingFallback } from "@/components/dependent/site-wide/PageLoadingFallback";

const LazyProductionPracticeV1 = lazy(() => import("./ProductionPracticeV1"));

const ProductionPracticeV1Screen = () => {
  return (
    <PageErrorBoundary>
      <Suspense fallback={<PageLoadingFallback />}>
        <LazyProductionPracticeV1 />
      </Suspense>
    </PageErrorBoundary>
  );
};

export { ProductionPracticeV1Screen };
export default ProductionPracticeV1Screen;
