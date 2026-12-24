import { createContext } from "react";

/** The parts each search by parts can find; empty until loaded. */
export type PartSearches = {
  glyphs: Set<string>;
  scottParts: Set<string>;
};

export const PartSearchContext = createContext<PartSearches>({
  glyphs: new Set(),
  scottParts: new Set(),
});
