import type { GlyphGraphShowKey } from "kanji-glyph-graph/dom";
import { useLocalStorage } from "@/hooks/use-local-storage";

const GLYPH_GRAPH_SHOW_KEY = "glyph-graph-show";

export type GlyphGraphShow = Record<GlyphGraphShowKey, boolean>;

const DEFAULT_GLYPH_GRAPH_SHOW: GlyphGraphShow = {
  partKeyword: true,
  partCharacter: true,
  svgStrokeOrder: true,
  strokeOrderRange: true,
  wrapIndicator: true,
};

/**
 * What each part of the parts graph shows (User Preferences → Kanji Glyph
 * Graph, or the graph's own cog). Saved, and the same in every graph.
 */
export const useGlyphGraphShow = () => {
  const [stored, setShow] = useLocalStorage<GlyphGraphShow>(
    GLYPH_GRAPH_SHOW_KEY,
    DEFAULT_GLYPH_GRAPH_SHOW
  );
  // Keys missing from an older saved value fall back to on.
  const show: GlyphGraphShow = { ...DEFAULT_GLYPH_GRAPH_SHOW, ...stored };
  return [show, setShow] as const;
};
