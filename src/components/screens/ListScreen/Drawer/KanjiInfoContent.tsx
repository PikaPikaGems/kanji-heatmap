import { ReactNode } from "react";

import { useIsKanjiWorkerReady } from "@/kanji-worker/kanji-worker-hooks";

import { ErrorBoundary } from "@/components/error";
import { KanjiCard } from "@/components/sections/KanjiInfoCard/KanjiCard";
import { KanjiDetails } from "@/components/sections/KanjiDetails/Details";
import { KanjiActionsBtns } from "@/components/dependent/site-wide/KanjiActionBtns";
import { KANJI_LAYOUT_ATTRIBUTE } from "@/lib/kanji-section-constants";
import { useSingleColumnView } from "@/hooks/use-single-column-view";
import { cn } from "@/lib/utils";
import { useCrossfade } from "@/hooks/use-crossfade";
import { PartSearchProvider } from "@/components/sections/KanjiDetails/PartSearchProvider";

const Layout = ({
  first,
  second,
  actionBar,
}: {
  first: ReactNode;
  second: ReactNode;
  actionBar: ReactNode;
}) => {
  // On wider screens too, everything stacks as it does on phones.
  const [singleColumn] = useSingleColumnView();
  return (
    <div
      {...{ [KANJI_LAYOUT_ATTRIBUTE]: "" }}
      className="flex flex-col w-full h-full"
    >
      {/* sm: sits above scroll area in normal flow — no z-index needed */}
      <div className={cn("flex justify-center", !singleColumn && "md:hidden")}>
        {actionBar}
      </div>
      <div
        className={cn(
          "flex-1 overflow-y-auto overflow-x-clip",
          !singleColumn && "md:overflow-hidden md:flex md:flex-row md:space-x-1"
        )}
      >
        {/* md+: left column scrolls independently */}
        <div
          className={cn(
            "hidden",
            !singleColumn &&
              "md:block md:px-1 md:overflow-y-auto md:min-w-96 md:max-w-96 md:w-96"
          )}
        >
          <ErrorBoundary details="Kanji Card in KanjiDrawer Layout">
            {first}
          </ErrorBoundary>
        </div>
        {/* md+: right column — actionBar pinned at top, details scroll below */}
        <div
          className={cn(
            "min-w-0 grow",
            !singleColumn && "md:flex md:flex-col md:overflow-hidden"
          )}
        >
          <div
            className={cn("hidden", !singleColumn && "md:block md:shrink-0")}
          >
            {actionBar}
          </div>
          <div className={cn(!singleColumn && "md:flex-1 md:overflow-y-auto")}>
            <ErrorBoundary details="Kanji Details in KanjiDrawer Layout">
              {second}
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );
};

export const KanjiInfoContent = ({ kanji }: { kanji: string }) => {
  const ready = useIsKanjiWorkerReady();
  const { displayed, opacity } = useCrossfade(kanji);

  if (!ready) {
    return null;
  }

  const fade = { style: { opacity, transition: "opacity 180ms ease" } };
  const card = <KanjiCard key={displayed} kanji={displayed} showJlpt={false} />;
  return (
    <PartSearchProvider>
      <Layout
        actionBar={<KanjiActionsBtns kanji={kanji} />}
        first={<div {...fade}>{card}</div>}
        second={
          <div {...fade}>
            <KanjiDetails kanji={displayed} smallScreenNode={card} />
          </div>
        }
      />
    </PartSearchProvider>
  );
};
