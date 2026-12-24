import { type ReactNode, useMemo } from "react";
import { itemSettings, useItemSettings } from "@/providers/item-settings-hooks";

/**
 * Tiles below use the "Study Status" border colors, whatever the saved
 * Border Color Meaning is.
 */
export const StudyStatusBorders = ({ children }: { children: ReactNode }) => {
  const settings = useItemSettings();
  // Memoized: every tile reads this context, so a new object on each render
  // would re-render the whole grid.
  const value = useMemo(
    () => ({ ...settings, borderColorMeaning: "study-status" as const }),
    [settings]
  );
  return (
    <itemSettings.StateContext.Provider value={value}>
      {children}
    </itemSettings.StateContext.Provider>
  );
};
