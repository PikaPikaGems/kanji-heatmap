import { useContext } from "react";
import { PartSearchContext } from "./PartSearchContext";

/** Which searches by parts can find `part`, and how many kanji each finds. */
export const usePartSearches = (part: string) => {
  const { glyphs, scottParts } = useContext(PartSearchContext);
  const glyphCounts = glyphs.get(part);
  const scottCount = scottParts.get(part);
  return {
    glyphCounts,
    scottCount,
    any: glyphCounts != null || scottCount != null,
  };
};
