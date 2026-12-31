import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LoadingInPlaceContext } from "./loading-in-place-context";

/**
 * A dashboard panel's content, pulsing while its data loads.
 *
 * For panels that start closed: they load only once opened, and the accordion
 * measures its content once, as it opens. So draw the real layout with empty
 * data meanwhile. A shorter placeholder (or none) makes the panel slide to
 * that height and then jump. Counts inside are a CountSkeleton until they are
 * known (`useIsLoadingInPlace`), never a 0.
 */
export const LoadingInPlace = ({
  loading,
  children,
}: {
  loading: boolean;
  children: ReactNode;
}) => (
  <div
    aria-busy={loading}
    className={cn(loading && "animate-pulse pointer-events-none")}
  >
    <LoadingInPlaceContext.Provider value={loading}>
      {children}
    </LoadingInPlaceContext.Provider>
  </div>
);
