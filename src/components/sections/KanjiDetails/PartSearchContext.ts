import { createContext } from "react";

/**
 * The parts each search by parts can find, with how many kanji it finds for
 * them; empty until loaded.
 */
export type PartSearches = {
  glyphs: Map<string, { all: number; directOnly: number }>;
  scottParts: Map<string, number>;
};

export const PartSearchContext = createContext<PartSearches>({
  glyphs: new Map(),
  scottParts: new Map(),
});
