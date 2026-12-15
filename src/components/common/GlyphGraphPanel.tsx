import { useEffect, useState, type ReactNode } from "react";
import {
  Infinity as InfinityIcon,
  ListTree,
  Network,
  Orbit,
} from "lucide-react";
import { KanjiGlyphGraph } from "kanji-glyph-graph/react";
import {
  codeOf,
  depth,
  graphFromData,
  strokesFromSvg,
  type GlyphData,
  type GlyphGraph,
} from "kanji-glyph-graph/core";
import type {
  GlyphGraphLayout,
  GlyphGraphShowKey,
} from "kanji-glyph-graph/dom";
import "kanji-glyph-graph/style.css";
import "./glyph-graph-kh.css";
import { SectionLoading } from "@/components/common/SectionLoading";
import { SettingsPopover } from "@/components/common/SettingsPopover";
import {
  SegmentedTabsList,
  type SegmentedTabOption,
} from "@/components/ui/segmented-tabs";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import {
  useGetKanjiInfoFn,
  useKanjiInfo,
} from "@/kanji-worker/kanji-worker-hooks";
import assetsPaths from "@/lib/assets-paths";
import { cnWarningText } from "@/lib/generic-cn";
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

  // Effect needed: fetches the kanji's graph and stroke drawing when the
  // modal opens, with cancellation on close; render and event handlers
  // cannot load on mount.
  useEffect(() => {
    const controller = new AbortController();
    const get = async (url: string) => {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response;
    };
    const load = async () => {
      try {
        const [data, svg] = await Promise.all([
          get(`${assetsPaths.GLYPH_GRAPH}${codeOf(kanji)}.json`).then(
            (response) => response.json() as Promise<GlyphData>
          ),
          get(localKanjiSvgUrl(kanji)).then((response) => response.text()),
        ]);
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
  }, [kanji]);

  return loaded;
};

type BreakdownType = "I" | "II";

/** What the graph shows; the tools above it set all but the last two. */
type GraphView = {
  type: BreakdownType;
  level: number | "all";
  layout: GlyphGraphLayout;
  show: Record<GlyphGraphShowKey, boolean>;
  /** The tapped part's path; "" is the kanji. */
  selected: string | null;
  /** Parts opened past the level. */
  open: Set<string>;
};

export type GlyphGraphPanelOptions = {
  /** The layout it opens in: tree unless given. */
  defaultLayout?: GlyphGraphLayout;
  /** Shown at the right of the cog, below the graph. */
  footer?: ReactNode;
};

const LAYOUTS: SegmentedTabOption<GlyphGraphLayout>[] = [
  { value: "list", label: <ListTree />, name: "List" },
  { value: "tree", label: <Network />, name: "Tree" },
  { value: "bubbles", label: <Orbit />, name: "Bubbles" },
];
const SHOW: [GlyphGraphShowKey, string][] = [
  ["partKeyword", "Names"],
  ["partCharacter", "Characters"],
  ["svgStrokeOrder", "Stroke numbers"],
  ["strokeOrderRange", "Stroke ranges"],
  ["wrapIndicator", "Wraps"],
];

/** One row of the app's tabs, its own Radix Tabs. */
const ToolTabs = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: SegmentedTabOption<T>[];
  onChange: (value: T) => void;
}) => (
  <Tabs value={value} onValueChange={(next) => onChange(next as T)}>
    <SegmentedTabsList
      compact
      label={label}
      value={value}
      options={options}
      className="font-bold [&_svg]:size-4"
    />
  </Tabs>
);

/** The dashed cog, at the lower left: switches for what each part shows. */
const ShowSettings = ({
  show,
  onChange,
}: {
  show: GraphView["show"];
  onChange: (show: GraphView["show"]) => void;
}) => (
  <SettingsPopover label="Parts graph settings" heading="Parts graph">
    <div className="flex flex-col gap-3 text-left">
      {SHOW.map(([key, text]) => (
        <label
          key={key}
          className="flex items-center gap-2 text-xs font-bold cursor-pointer select-none"
        >
          <Switch
            checked={show[key]}
            onCheckedChange={(on) => onChange({ ...show, [key]: on })}
          />
          {text}
        </label>
      ))}
    </div>
  </SettingsPopover>
);

const Graph = ({
  graph,
  strokes,
  soundPart,
  defaultLayout,
  footer,
}: {
  graph: GlyphGraph;
  strokes: string[];
  soundPart: string | undefined;
} & GlyphGraphPanelOptions) => {
  const [view, setView] = useState<GraphView>({
    type: "I",
    level: 1,
    layout: defaultLayout ?? "tree",
    show: {
      partKeyword: true,
      partCharacter: true,
      svgStrokeOrder: true,
      strokeOrderRange: true,
      wrapIndicator: true,
    },
    selected: null,
    open: new Set(),
  });
  const getKanjiInfo = useGetKanjiInfoFn();
  const label = (char: string) => getKanjiInfo?.(char)?.keyword;

  // Levels past the tree's depth show nothing new: off, and "All" is on.
  const max = depth(
    view.type === "II" ? (graph.typeII ?? graph.typeI) : graph.typeI
  );
  const level =
    view.level === "all" || view.level >= max ? "all" : String(view.level);

  return (
    // The tabs stay on top and the cog at the lower left; the graph
    // scrolls between them.
    <div className="flex flex-col flex-1 min-h-0 pt-1">
      <div className="flex flex-wrap items-center justify-center gap-1.5 mb-4 shrink-0">
        <ToolTabs
          label="Breakdown type"
          value={view.type}
          options={[
            {
              value: "I",
              label: "I",
              name: "Type I: parts may wrap around others",
            },
            {
              value: "II",
              label: "II",
              name: "Type II: only strokes written in a row",
            },
          ]}
          // The other tree has other paths: start it fresh.
          onChange={(type) =>
            setView({ ...view, type, selected: null, open: new Set() })
          }
        />
        <ToolTabs
          label="Layout"
          value={view.layout}
          options={LAYOUTS}
          onChange={(layout) => setView({ ...view, layout })}
        />
        <ToolTabs
          label="Level"
          value={level}
          options={[
            ...[1, 2, 3].map((n) => ({
              value: String(n),
              label: String(n),
              name: `Level ${n}`,
              disabled: n >= max,
            })),
            { value: "all", label: <InfinityIcon />, name: "All levels" },
          ]}
          onChange={(next) =>
            setView({
              ...view,
              level: next === "all" ? "all" : Number(next),
              open: new Set(),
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
          show={view.show}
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
      <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t shrink-0">
        <ShowSettings
          show={view.show}
          onChange={(show) => setView({ ...view, show })}
        />
        {footer}
      </div>
    </div>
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
  const loaded = useGlyphGraphData(kanji);
  const hover = useKanjiInfo(kanji, "hover-card");

  const hoverDone = hover.status === "success" || hover.status === "error";

  if (loaded.status === "loading" || !hoverDone) {
    return <SectionLoading label="Loading parts graph" />;
  }
  if (loaded.status === "error") {
    return (
      <p className={`py-8 text-sm text-center ${cnWarningText}`}>
        Couldn&apos;t load the parts graph for {kanji}.
      </p>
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
