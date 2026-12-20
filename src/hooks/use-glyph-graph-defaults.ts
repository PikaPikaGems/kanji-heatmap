import type { GlyphGraphLayout } from "kanji-glyph-graph/dom";
import { useLocalStorage } from "@/hooks/use-local-storage";

const GLYPH_GRAPH_DEFAULTS_KEY = "glyph-graph-defaults";

export type GlyphGraphBreakdownType = "I" | "II";
export type GlyphGraphLevel = number | "all";

/** The parts graph toolbar's starting values. */
export type GlyphGraphDefaults = {
  layout: GlyphGraphLayout;
  level: GlyphGraphLevel;
  type: GlyphGraphBreakdownType;
};

export const DEFAULT_GLYPH_GRAPH_DEFAULTS: GlyphGraphDefaults = {
  layout: "tree",
  level: 1,
  type: "II",
};

/**
 * How every parts graph starts (User Preferences → Kanji Parts Breakdown):
 * its layout, level and breakdown type. The graph's own toolbar changes only
 * that graph.
 */
export const useGlyphGraphDefaults = () => {
  const [stored, setDefault] = useLocalStorage<GlyphGraphDefaults>(
    GLYPH_GRAPH_DEFAULTS_KEY,
    DEFAULT_GLYPH_GRAPH_DEFAULTS
  );
  // Keys missing from an older saved value fall back to the defaults.
  const defaults: GlyphGraphDefaults = {
    ...DEFAULT_GLYPH_GRAPH_DEFAULTS,
    ...stored,
  };
  return [defaults, setDefault] as const;
};
