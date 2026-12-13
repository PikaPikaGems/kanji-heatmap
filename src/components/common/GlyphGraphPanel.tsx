import { useEffect, useState, type ReactNode } from "react";
import { Settings } from "lucide-react";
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
import { GenericPopover } from "@/components/common/GenericPopover";
import { SectionLoading } from "@/components/common/SectionLoading";
import { GridButton } from "@/components/shared-practice/LevelGridSelector";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  useGetKanjiInfoFn,
  useKanjiInfo,
} from "@/kanji-worker/kanji-worker-hooks";
import assetsPaths from "@/lib/assets-paths";
import { freqCategoryCn } from "@/lib/freq/freq-category";
import { cnSectionHeading, cnWarningText } from "@/lib/generic-cn";
import { localKanjiSvgUrl } from "@/lib/kanji-svg-url";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";

/*
 * The parts graph (kanji-glyph-graph): the kanji as a tree of parts, from
 * its stroke order. Its own chunk, loaded when the modal opens, so the
 * package's script and styles cost nothing until then.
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

const TYPES: [BreakdownType, string, string][] = [
  ["I", "Type I", "Parts may wrap around others (国 = 囗 + 玉)"],
  ["II", "Type II", "Only strokes written in a row (国 = 冂 + 玉 + 一)"],
];
const LEVELS = [1, 2, 3];
const LAYOUTS: [GlyphGraphLayout, string][] = [
  ["list", "List"],
  ["tree", "Tree"],
  ["bubbles", "Bubbles"],
];
const SHOW: [GlyphGraphShowKey, string][] = [
  ["partKeyword", "Names"],
  ["partCharacter", "Characters"],
  ["svgStrokeOrder", "Stroke numbers"],
  ["strokeOrderRange", "Stroke ranges"],
  ["wrapIndicator", "Wraps"],
];

/** A heading above a row of option buttons. */
const OptionGroup = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div
    role="group"
    aria-label={label}
    className="flex flex-col items-start gap-1.5 text-left"
  >
    <span className={cnSectionHeading}>{label}</span>
    <div className="flex gap-2">{children}</div>
  </div>
);

/** One option: the batch picker's square, sized for a word or a number. */
const OptionButton = ({
  selected,
  onClick,
  disabled,
  wide,
  title,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  wide?: boolean;
  title?: string;
  children: ReactNode;
}) => (
  <span title={title} className="flex">
    <GridButton
      fillCn={`${freqCategoryCn[0]} text-foreground`}
      selected={selected}
      onClick={onClick}
      disabled={disabled}
      className={
        wide
          ? "h-9 px-3 aspect-auto"
          : "size-9 disabled:opacity-40 disabled:hover:brightness-100"
      }
    >
      {children}
    </GridButton>
  </span>
);

/** The cog: switches for what each part shows. */
const ShowSettings = ({
  show,
  onChange,
}: {
  show: GraphView["show"];
  onChange: (show: GraphView["show"]) => void;
}) => (
  <GenericPopover
    modal
    trigger={
      <Button
        variant="outline"
        size="icon"
        className="rounded-lg size-9"
        aria-label="What to show"
        title="What to show"
      >
        <Settings />
      </Button>
    }
    contentClassName="w-auto p-4"
    content={
      <div className="flex flex-col gap-3">
        <span className={cnSectionHeading}>Show</span>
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
    }
  />
);

const Graph = ({
  graph,
  strokes,
  soundPart,
}: {
  graph: GlyphGraph;
  strokes: string[];
  soundPart: string | undefined;
}) => {
  const [view, setView] = useState<GraphView>({
    type: "I",
    level: 1,
    layout: "tree",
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
  const isAll = view.level === "all" || view.level >= max;

  return (
    <div className="flex flex-col pt-1">
      <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-3 mb-3">
        <OptionGroup label="Type">
          {TYPES.map(([type, text, hint]) => (
            <OptionButton
              key={type}
              wide
              title={hint}
              selected={view.type === type}
              // The other tree has other paths: start it fresh.
              onClick={() =>
                setView({ ...view, type, selected: null, open: new Set() })
              }
            >
              {text}
            </OptionButton>
          ))}
        </OptionGroup>
        <OptionGroup label="Level">
          {LEVELS.map((level) => (
            <OptionButton
              key={level}
              selected={view.level === level && !isAll}
              disabled={level >= max}
              onClick={() => setView({ ...view, level, open: new Set() })}
            >
              {level}
            </OptionButton>
          ))}
          <OptionButton
            wide
            selected={isAll}
            onClick={() => setView({ ...view, level: "all", open: new Set() })}
          >
            All
          </OptionButton>
        </OptionGroup>
      </div>
      <div className="flex items-end justify-between gap-2 mb-3.5">
        <OptionGroup label="Layout">
          {LAYOUTS.map(([layout, text]) => (
            <OptionButton
              key={layout}
              wide
              selected={view.layout === layout}
              onClick={() => setView({ ...view, layout })}
            >
              {text}
            </OptionButton>
          ))}
        </OptionGroup>
        <ShowSettings
          show={view.show}
          onChange={(show) => setView({ ...view, show })}
        />
      </div>
      {/* The app's colours, light and dark; the sound part is lime, as on
          the card. */}
      <div className="[--gg-surface:hsl(var(--background))] [--gg-ink:hsl(var(--foreground))] [--gg-muted:hsl(var(--muted-foreground))] [--gg-accent:hsl(var(--ring))] [--gg-accent-ink:hsl(var(--background))] [--gg-well:theme(colors.neutral.100)] dark:[--gg-well:theme(colors.neutral.900)] [--gg-line:theme(colors.neutral.300)] dark:[--gg-line:theme(colors.neutral.700)] [--gg-dim:theme(colors.neutral.300)] dark:[--gg-dim:theme(colors.neutral.600)] [--gg-root-size:112px] [--gg-part-size:56px] [&_.gg]:rounded-none [&_.gg]:px-0 [&_.gg]:py-1">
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
          getKanjiPartClassName={(part) =>
            part === soundPart
              ? "[--gg-tile-border-color:theme(colors.lime.400)] [--gg-tile-border-width:2px]"
              : null
          }
          onChange={(change) => setView((now) => ({ ...now, ...change }))}
        />
      </div>
    </div>
  );
};

/**
 * The parts graph and its tools, once the kanji's data and its sound part
 * have loaded: the graph reads its functions when its view changes, so the
 * sound part must be known before it first draws.
 */
const GlyphGraphPanel = ({ kanji }: { kanji: string }) => {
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
    />
  );
};

export default GlyphGraphPanel;
