import { ReactNode } from "react";
import { ErrorBoundary } from "@/components/error";
import { ControlBarErrorFallback } from "./ControlBar/ControlBarErrorFallback";

/**
 * The fixed control bar over a scrolling tile area, shared by the screens that
 * list kanji (/ and /mastery). Each passes its own `controlBar` and `badge`
 * (one or more badges: the first sits at the left, the last at the right).
 */
export const ListScreenLayout = ({
  children,
  controlBar,
  badge,
}: {
  children: ReactNode;
  controlBar: ReactNode;
  badge?: ReactNode;
}) => {
  return (
    <>
      {/* top-0: pinned to the viewport's top, not to wherever page flow puts
          it (iOS can recompute that spot on a later layout and nudge the
          bar down). */}
      <div className="fixed-viewport-layer fix-scroll-layout-shift-right fixed top-0 w-full pt-12 pb-2 z-40 bg-background">
        <section className="mx-auto max-w-screen-xl flex border-0 space-x-1 sticky pt-1 pl-2 pr-1 w-full ">
          <ErrorBoundary fallback={<ControlBarErrorFallback />}>
            {controlBar}
            {/* One row for all the badges, so they share its width and never
                overlap. Absolute so it never joins the ControlBar flex row
                and squeezes the sort/presentation icon buttons out of view.
                It hangs over the tiles, so taps between badges go through. */}
            <div className="absolute top-[48px] left-2 right-1 flex justify-between gap-2 pointer-events-none [&>*]:pointer-events-auto">
              {badge}
            </div>
          </ErrorBoundary>
        </section>
      </div>
      <div className="relative pt-[6.25rem] -z-0 flex flex-wrap items-center justify-center overflow-x-hidden">
        {children}
      </div>
    </>
  );
};
