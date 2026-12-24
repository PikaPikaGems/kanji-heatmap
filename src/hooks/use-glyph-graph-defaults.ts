import type { GlyphGraphLayout } from "kanji-glyph-graph/dom";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { safeReadJson } from "@/lib/storage";

const GLYPH_GRAPH_DEFAULTS_KEY = "glyph-graph-starting-view";

/**
 * Where the defaults were saved while they were tree, level 1 and type II. That
 * value was saved the first time a graph opened, so it doesn't mean the player
 * picked it.
 */
const OLD_DEFAULTS_KEY = "glyph-graph-defaults";
const OLD_UNTOUCHED_DEFAULTS = '{"layout":"tree","level":1,"type":"II"}';

export type GlyphGraphBreakdownType = "I" | "II";
export type GlyphGraphLevel = number | "all";

/** The parts graph toolbar's starting values. */
export type GlyphGraphDefaults = {
  layout: GlyphGraphLayout;
  level: GlyphGraphLevel;
  type: GlyphGraphBreakdownType;
};

export const DEFAULT_GLYPH_GRAPH_DEFAULTS: GlyphGraphDefaults = {
  layout: "list",
  level: 1,
  type: "I",
};

/** The defaults, or what the player had picked under the old key. */
const readInitialDefaults = (): GlyphGraphDefaults =>
  localStorage.getItem(OLD_DEFAULTS_KEY) === OLD_UNTOUCHED_DEFAULTS
    ? DEFAULT_GLYPH_GRAPH_DEFAULTS
    : safeReadJson(OLD_DEFAULTS_KEY, DEFAULT_GLYPH_GRAPH_DEFAULTS);

/**
 * How every parts graph starts (User Preferences → Kanji Parts Breakdown):
 * its layout, level and breakdown type. The graph's own toolbar changes only
 * that graph.
 */
export const useGlyphGraphDefaults = () => {
  const [stored, setDefault] = useLocalStorage<GlyphGraphDefaults>(
    GLYPH_GRAPH_DEFAULTS_KEY,
    readInitialDefaults()
  );
  // Keys missing from an older saved value fall back to the defaults.
  const defaults: GlyphGraphDefaults = {
    ...DEFAULT_GLYPH_GRAPH_DEFAULTS,
    ...stored,
  };
  return [defaults, setDefault] as const;
};
