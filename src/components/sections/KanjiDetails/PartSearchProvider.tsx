import { type ReactNode, useMemo } from "react";
import {
  useGlyphDrawer,
  useSphmnDrawer,
} from "@/kanji-worker/kanji-worker-hooks";
import { PartSearchContext } from "./PartSearchContext";

/** Lets the part popovers inside link to the searches that know their part. */
export const PartSearchProvider = ({ children }: { children: ReactNode }) => {
  const { data: glyphs } = useGlyphDrawer();
  const { data: scottParts } = useSphmnDrawer();
  // Memoised: a new value would re-render every part of the kanji details,
  // and building the sets walks some 1,700 parts.
  const searches = useMemo(
    () => ({
      glyphs: new Set(glyphs?.map(({ glyph }) => glyph)),
      scottParts: new Set(scottParts?.map(([part]) => part)),
    }),
    [glyphs, scottParts]
  );
  return (
    <PartSearchContext.Provider value={searches}>
      {children}
    </PartSearchContext.Provider>
  );
};
