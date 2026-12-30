import { lazy, Suspense } from "react";
import { ListScreenFallback } from "../ListScreen/ListScreenFallback";

const LazyEditBookmarksScreen = lazy(() => import("./EditBookmarksScreen"));
const LazyEditReviewPileScreen = lazy(() => import("./EditReviewPileScreen"));

const EditBookmarksScreen = () => (
  <Suspense fallback={<ListScreenFallback />}>
    <LazyEditBookmarksScreen />
  </Suspense>
);

const EditReviewPileScreen = () => (
  <Suspense fallback={<ListScreenFallback />}>
    <LazyEditReviewPileScreen />
  </Suspense>
);

export { EditBookmarksScreen, EditReviewPileScreen };
