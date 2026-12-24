import { lazy, Suspense } from "react";
import { ListScreenFallback } from "../ListScreen/ListScreenFallback";

const LazyEditScreen = lazy(() => import("./EditScreen"));

const EditScreen = () => (
  <Suspense fallback={<ListScreenFallback />}>
    <LazyEditScreen />
  </Suspense>
);

export { EditScreen };
