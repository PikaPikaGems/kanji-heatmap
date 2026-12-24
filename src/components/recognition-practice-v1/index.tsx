import { lazy, Suspense } from "react";
import { PageErrorBoundary } from "@/components/error";
import { PageLoadingFallback } from "@/components/dependent/site-wide/PageLoadingFallback";

const LazyRecognitionPracticeV1 = lazy(() => import("./RecognitionPracticeV1"));
const LazyRecognitionPractice2 = lazy(() => import("./RecognitionPractice2"));

const RecognitionPracticeV1Screen = () => {
  return (
    <PageErrorBoundary>
      <Suspense fallback={<PageLoadingFallback />}>
        <LazyRecognitionPracticeV1 />
      </Suspense>
    </PageErrorBoundary>
  );
};

const RecognitionPractice2Screen = () => (
  <PageErrorBoundary>
    <Suspense fallback={<PageLoadingFallback />}>
      <LazyRecognitionPractice2 />
    </Suspense>
  </PageErrorBoundary>
);

export { RecognitionPracticeV1Screen, RecognitionPractice2Screen };
export default RecognitionPracticeV1Screen;
