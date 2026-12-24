import { useContext } from "react";
import { PartSearchContext } from "./PartSearchContext";

/** Which searches by parts can find `part`. */
export const usePartSearches = (part: string) => {
  const { glyphs, scottParts } = useContext(PartSearchContext);
  const byGlyph = glyphs.has(part);
  const byScottPart = scottParts.has(part);
  return { byGlyph, byScottPart, any: byGlyph || byScottPart };
};
