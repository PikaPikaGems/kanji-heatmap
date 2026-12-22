import { useEffect, useState, type ReactNode } from "react";
import { KanjiGlyphGraph } from "kanji-glyph-graph/react";
import {
  depth,
  graphFromData,
  strokesFromSvg,
  type GlyphGraph,
} from "kanji-glyph-graph/core";
import "kanji-glyph-graph/style.css";
import "./glyph-graph-kh.css";
import { DefaultErrorFallback } from "@/components/error";
import { OfflineCard } from "@/components/error/OfflineCard";
import { PracticeButton } from "@/components/ui/practice-button";
import { SectionLoading } from "@/components/common/SectionLoading";
import { SettingsPopover } from "@/components/common/SettingsPopover";
import { GlyphGraphShowFields } from "@/components/common/GlyphGraphShowFields";
import { useNetworkState } from "@/hooks/use-network-state";
import { useGlyphGraphShow } from "@/hooks/use-glyph-graph-show";
import { GlyphGraphToolbar } from "@/components/common/GlyphGraphToolbar";
import {
  useGlyphGraphDefaults,
  type GlyphGraphDefaults,
} from "@/hooks/use-glyph-graph-defaults";
import {
  useGetKanjiInfoFn,
  useKanjiInfo,
} from "@/kanji-worker/kanji-worker-hooks";
import KANJI_WORKER_SINGLETON from "@/kanji-worker/kanji-worker-promise-wrapper";
import { localKanjiSvgUrl } from "@/lib/kanji-svg-url";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";

/*
 * The parts graph (kanji-glyph-graph): the kanji as a tree of parts, from
 * its stroke order. Its own chunk, loaded when the modal or the drawer's
 * Parts Graph first shows it, so the package's script and styles cost
 * nothing until then.
 */

type Loaded =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; graph: GlyphGraph; strokes: string[] };

/** The kanji's graph and its strokes (from the SVG the app ships). */
const useGlyphGraphData = (kanji: string) => {
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // Effect needed: fetches the kanji's graph and stroke drawing when the
  // modal opens (and again on "Try again"), with cancellation on close; render and event handlers
  // cannot load on mount.
  useEffect(() => {
    const controller = new AbortController();
    const loadSvg = async () => {
      const url = localKanjiSvgUrl(kanji);
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response.text();
    };
    const load = async () => {
      try {
        const [data, svg] = await Promise.all([
          KANJI_WORKER_SINGLETON.request({
            type: "glyph-graph",
            payload: kanji,
          }),
          loadSvg(),
        ]);
        if (data == null) throw new Error(`No parts graph for ${kanji}`);
        if (controller.signal.aborted) return;
        setLoaded({
          status: "ready",
          graph: graphFromData(kanji, data),
          strokes: strokesFromSvg(svg),
        });
      } catch {
        if (!controller.signal.aborted) setLoaded({ status: "error" });
      }
    };
    void load();
    return () => controller.abort();
  }, [kanji, attempt]);

  const retry = () => {
    setLoaded({ status: "loading" });
    setAttempt((n) => n + 1);
  };
  return { loaded, retry };
};

/** What the graph shows; the tools above it set all but the last two. */
type GraphView = GlyphGraphDefaults & {
  /** The tapped part's path; "" is the kanji. */
  selected: string | null;
  /** Parts opened past the level. */
  open: Set<string>;
};

export type GlyphGraphPanelOptions = {
  /** Shown at the left of the cog, below the graph. */
  footer?: ReactNode;
};

/** The dashed cog, at the lower right: switches for what each part shows. */
const ShowSettings = ({ wrapsDisabled }: { wrapsDisabled: boolean }) => (
  <SettingsPopover label="Parts graph settings" heading="Parts graph">
    <GlyphGraphShowFields wrapsDisabled={wrapsDisabled} />
  </SettingsPopover>
);

const Graph = ({
  graph,
  strokes,
  soundPart,
  footer,
}: {
  graph: GlyphGraph;
  strokes: string[];
  soundPart: string | undefined;
} & GlyphGraphPanelOptions) => {
  // Starts as User Preferences → Kanji Parts Breakdown says.
  const [defaults] = useGlyphGraphDefaults();
  const [view, setView] = useState<GraphView>(() => ({
    ...defaults,
    selected: null,
    open: new Set(),
  }));
  const [show] = useGlyphGraphShow();
  const getKanjiInfo = useGetKanjiInfoFn();
  const label = (char: string) => getKanjiInfo?.(char)?.keyword;

  // Levels past the tree's depth show nothing new: off, and "All" is on.
  const max = depth(
    view.type === "II" ? (graph.typeII ?? graph.typeI) : graph.typeI
  );

  return (
    // The tabs stay on top and the cog at the lower right; the graph
    // scrolls between them.
    <div className="flex flex-col flex-1 min-h-0 pt-1">
      <div className="mb-4 shrink-0">
        <GlyphGraphToolbar
          value={view}
          maxLevel={max}
          onChange={(change) =>
            setView({
              ...view,
              ...change,
              // A new level or tree starts closed; the other tree has other
              // paths, so it starts with nothing selected.
              ...(change.level !== undefined && { open: new Set() }),
              ...(change.type !== undefined && {
                selected: null,
                open: new Set(),
              }),
            })
          }
        />
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto kh-gg">
        <KanjiGlyphGraph
          graph={graph}
          strokes={strokes}
          layout={view.layout}
          breakdownType={view.type}
          level={view.level}
          selected={view.selected}
          open={view.open}
          show={show}
          getKanjiPartLabel={label}
          getSingleStrokeLabel={label}
          showPartTypeIconLabel={null}
          // The sound part is lime, as on the card (never the kanji itself).
          getKanjiPartClassName={(part, kanji) =>
            part === soundPart && part !== kanji ? "kh-gg-sound" : null
          }
          onChange={(change) => setView((now) => ({ ...now, ...change }))}
        />
      </div>
      <div className="flex items-center gap-2 pt-3 mt-3 border-t shrink-0">
        {footer}
        {/* On the right without a footer (the modal) too. */}
        <div className="ml-auto">
          <ShowSettings wrapsDisabled={view.type === "II"} />
        </div>
      </div>
    </div>
  );
};

/** The app's error screen, or its offline card, in place of the graph. */
const GraphUnavailable = ({
  kanji,
  onRetry,
}: {
  kanji: string;
  onRetry: () => void;
}) => {
  const { online } = useNetworkState();
  if (!online) {
    return <OfflineCard message={`Go online to see the parts of ${kanji}.`} />;
  }
  return (
    <DefaultErrorFallback
      message={`Couldn't load the parts of ${kanji}.`}
      actions={
        <PracticeButton variant="secondary" onClick={onRetry}>
          Try again
        </PracticeButton>
      }
    />
  );
};

/**
 * The parts graph and its tools, once the kanji's data and its sound part
 * have loaded: the graph reads its functions when its view changes, so the
 * sound part must be known before it first draws.
 */
const GlyphGraphPanel = ({
  kanji,
  ...options
}: { kanji: string } & GlyphGraphPanelOptions) => {
  const { loaded, retry } = useGlyphGraphData(kanji);
  const hover = useKanjiInfo(kanji, "hover-card");

  const hoverDone = hover.status === "success" || hover.status === "error";

  if (loaded.status === "loading" || !hoverDone) {
    return <SectionLoading label="Loading parts graph" delayed />;
  }
  if (loaded.status === "error") {
    return (
      // Scrolls itself, like the graph: the modal's body doesn't.
      <div className="flex-1 min-h-0 overflow-y-auto">
        <GraphUnavailable kanji={kanji} onRetry={retry} />
      </div>
    );
  }
  return (
    <Graph
      graph={loaded.graph}
      strokes={loaded.strokes}
      soundPart={(hover.data as HoverItemReturnData | null)?.phonetic?.phonetic}
      {...options}
    />
  );
};

export default GlyphGraphPanel;
