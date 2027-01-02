import { type ComponentProps, lazy, Suspense } from "react";
import {
  useGetKanjiInfoFn,
  useKanjiSearch,
} from "@/kanji-worker/kanji-worker-hooks";
import { toSearchSettings } from "@/lib/settings/search-settings-adapter";
import {
  getCachedStore,
  REVIEW_PILE_ALL_KEY,
  snapshotValue,
} from "@/lib/engine/store-cache";
import { isQueryFailed } from "../is-query-failed";
import { useDashboardAccount, useLiveOrEmpty } from "../use-live-or-empty";
import { useEngineApi } from "@/lib/engine/use-engine-query";
import { useSteadyReviewPile } from "@/lib/engine/use-review-pile";
import { PracticeButton } from "@/components/ui/practice-button";
import { LoadingInPlace } from "../LoadingInPlace";
import { PanelNotice } from "../PanelNotice";
import { MasteryBars } from "./MasteryBars";
import { MasteryTopLists } from "./MasteryTopLists";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";
import { Accordion } from "@/components/ui/accordion";
import { cnWarningText } from "@/lib/generic-cn";
import type {
  MasteryCardKind,
  MasteryMetric,
} from "@/lib/engine/mastery-metrics";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useGetAnchorIndexFn } from "@/providers/kanji-representative-word-hooks";
import type { MasteryKindFilter } from "./MasteryKindFilters";
import { MASTERY_CARD_KINDS } from "./mastery-tally";

// The top lists' tiles link `?open=<kanji>`, which opens the drawer here.
const KanjiDrawerGlobal = lazy(
  () => import("@/components/screens/ListScreen/Drawer/KanjiDrawerGlobal")
);

/** What the bars draw while loading. */
const NO_DATA: Pick<
  ComponentProps<typeof MasteryBars>,
  "pile" | "allKanji" | "getInfo" | "getAnchor"
> = { pile: [], allKanji: [], getInfo: () => null, getAnchor: () => null };

/** One collapsible statistics section per measure, Mastery first (open). */
const STATS_SECTIONS: readonly { metric: MasteryMetric; title: string }[] = [
  { metric: "mastery", title: "Mastery by Level" },
  { metric: "difficulty", title: "Difficulty by Level" },
  { metric: "stability", title: "Stability by Level" },
];

/** Card types the statistics show; every section shares (and remembers) it. */
const SHOWN_KINDS_KEY = "dashboard-mastery-card-kinds";
const ALL_KINDS_SHOWN: MasteryKindFilter = {
  reading: true,
  secondaryReading: true,
  writing: true,
  combined: true,
};

const ALL_KANJI_SEARCH = toSearchSettings(new URLSearchParams());

const LoadFailed = ({ onRetry }: { onRetry?: () => void }) => (
  <PanelNotice>
    <p className={cnWarningText}>Couldn&apos;t load your kanji mastery.</p>
    {onRetry ? (
      <PracticeButton variant="secondary" onClick={onRetry}>
        Try again
      </PracticeButton>
    ) : null}
  </PanelNotice>
);

/**
 * Pile snapshot + kanji data -> failed / the mastery view, which pulses with
 * empty bars while loading. With no account to read the pile from, the view
 * draws an empty pile.
 */
export const KanjiMasteryBody = () => {
  const loggedIn = useDashboardAccount() === "live";
  const api = useEngineApi();
  const pile = useSteadyReviewPile();
  const rows = useLiveOrEmpty(snapshotValue(pile), []);
  const getInfo = useGetKanjiInfoFn();
  const search = useKanjiSearch(ALL_KANJI_SEARCH);
  const [savedKinds, setShownKind] = useLocalStorage<MasteryKindFilter>(
    SHOWN_KINDS_KEY,
    ALL_KINDS_SHOWN
  );
  // Saved before Reading II existed: its key is missing, so it shows.
  const shownKinds = { ...ALL_KINDS_SHOWN, ...savedKinds };
  const onKindsChange = (checked: MasteryCardKind[]) => {
    for (const kind of MASTERY_CARD_KINDS) {
      setShownKind(kind, checked.includes(kind));
    }
  };
  const getAnchor = useGetAnchorIndexFn();

  if (loggedIn && pile.status === "failed" && isQueryFailed(pile)) {
    return (
      <LoadFailed
        onRetry={
          pile.retryable && api
            ? () =>
                void getCachedStore(api, REVIEW_PILE_ALL_KEY, (a) =>
                  a.reviews.pile.watchAll()
                ).refresh()
            : undefined
        }
      />
    );
  }
  if (
    (loggedIn && pile.status === "ready" && !pile.result.ok) ||
    search.status === "error"
  ) {
    return <LoadFailed />;
  }

  const allKanji = search.data;
  const loading = !rows || !allKanji || !getInfo || !getAnchor;
  // All of it or none: a half-loaded pile would count toward the wrong levels.
  const data = loading ? NO_DATA : { pile: rows, allKanji, getInfo, getAnchor };

  return (
    <LoadingInPlace loading={loading}>
      {/* Mastery starts open, like the first Fill in the Kanji group. */}
      <Accordion
        type="multiple"
        defaultValue={[STATS_SECTIONS[0].title]}
        className="animate-fade-in"
      >
        {STATS_SECTIONS.map(({ metric, title }) => (
          <SubsectionAccordionItem key={metric} title={title}>
            <MasteryBars
              metric={metric}
              shownKinds={shownKinds}
              onKindsChange={onKindsChange}
              {...data}
            />
          </SubsectionAccordionItem>
        ))}
        <MasteryTopLists pile={data.pile} getInfo={data.getInfo} />
      </Accordion>
      <Suspense fallback={null}>
        <KanjiDrawerGlobal />
      </Suspense>
    </LoadingInPlace>
  );
};
