import { createContext } from "react";
import type { GlyphDrawerEntry } from "@/lib/glyph-search";

/**
 * The parts each search by parts can find, with how many kanji it finds for
 * them; empty until loaded.
 */
export type PartSearches = {
  glyphs: Map<string, Pick<GlyphDrawerEntry, "counts" | "countsWithOriginal">>;
  scottParts: Map<string, number>;
};

export const PartSearchContext = createContext<PartSearches>({
  glyphs: new Map(),
  scottParts: new Map(),
});
