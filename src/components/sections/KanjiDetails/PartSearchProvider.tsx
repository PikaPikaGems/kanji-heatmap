import { type ReactNode, useMemo } from "react";
import {
  useGlyphDrawer,
  useSphmnDrawer,
} from "@/kanji-worker/kanji-worker-hooks";
import type { GlyphCounts } from "@/lib/glyph-search";
import { PartSearchContext } from "./PartSearchContext";

/** Lets the part popovers inside link to the searches that know their part. */
export const PartSearchProvider = ({ children }: { children: ReactNode }) => {
  const { data: glyphs } = useGlyphDrawer();
  const { data: scottParts } = useSphmnDrawer();
  // Memoised: a new value would re-render every part of the kanji details,
  // and building the maps walks some 1,700 parts.
  const searches = useMemo(
    () => ({
      glyphs: new Map(
        glyphs?.map(({ glyph, type, counts, countsMerged }) => {
          // The drawer's 0 leaves out that a kanji still finds itself.
          const own = type === "kanji" ? 1 : 0;
          const withOwn = ({ all, directOnly }: GlyphCounts) => ({
            all,
            directOnly: directOnly || own,
          });
          return [
            glyph,
            { counts: withOwn(counts), countsMerged: withOwn(countsMerged) },
          ];
        })
      ),
      scottParts: new Map(
        scottParts?.map(([part, matches]) => [part, matches])
      ),
    }),
    [glyphs, scottParts]
  );
  return (
    <PartSearchContext.Provider value={searches}>
      {children}
    </PartSearchContext.Provider>
  );
};
