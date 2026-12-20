import {
  Infinity as InfinityIcon,
  ListTree,
  Network,
  Orbit,
} from "lucide-react";
import type { GlyphGraphLayout } from "kanji-glyph-graph/dom";
import {
  SegmentedTabsList,
  type SegmentedTabOption,
} from "@/components/ui/segmented-tabs";
import { Tabs } from "@/components/ui/tabs";
import type {
  GlyphGraphBreakdownType,
  GlyphGraphDefaults,
  GlyphGraphLevel,
} from "@/hooks/use-glyph-graph-defaults";

const LAYOUTS: SegmentedTabOption<GlyphGraphLayout>[] = [
  { value: "list", label: <ListTree />, name: "List" },
  { value: "tree", label: <Network />, name: "Tree" },
  { value: "bubbles", label: <Orbit />, name: "Bubbles" },
];

const TYPES: SegmentedTabOption<GlyphGraphBreakdownType>[] = [
  { value: "I", label: "I", name: "Type I: parts may wrap around others" },
  { value: "II", label: "II", name: "Type II: only strokes written in a row" },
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

/**
 * The parts graph's Layout, Level and Type I / II tabs: above the graph, and
 * in User Preferences → Kanji Parts Breakdown for how every graph starts.
 */
export const GlyphGraphToolbar = ({
  value,
  maxLevel,
  onChange,
}: {
  value: GlyphGraphDefaults;
  /** The kanji's depth: deeper levels are off and show as "All". */
  maxLevel?: number;
  onChange: (change: Partial<GlyphGraphDefaults>) => void;
}) => {
  const level =
    value.level === "all" || (maxLevel != null && value.level >= maxLevel)
      ? "all"
      : String(value.level);

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <ToolTabs
        label="Layout"
        value={value.layout}
        options={LAYOUTS}
        onChange={(layout) => onChange({ layout })}
      />
      <ToolTabs
        label="Level"
        value={level}
        options={[
          ...[1, 2, 3].map((n) => ({
            value: String(n),
            label: String(n),
            name: `Level ${n}`,
            disabled: maxLevel != null && n >= maxLevel,
          })),
          { value: "all", label: <InfinityIcon />, name: "All levels" },
        ]}
        onChange={(next) =>
          onChange({
            level: (next === "all" ? "all" : Number(next)) as GlyphGraphLevel,
          })
        }
      />
      <ToolTabs
        label="Breakdown type"
        value={value.type}
        options={TYPES}
        onChange={(type) => onChange({ type })}
      />
    </div>
  );
};
