import { ReactNode, useMemo } from "react";
import { useLocalStorage } from "../hooks/use-local-storage";

import { ItemSettings, LEGACY_TILE_STYLES } from "@/lib/settings/settings";
import { defaultItemSettingsValue, itemSettings } from "./item-settings-hooks";

const storageKey = "item-settings";

/** Settings saved before the accent edge settings had a tileStyle instead. */
type StoredItemSettings = ItemSettings & { tileStyle?: string };

export function ItemSettingsProvider({ children }: { children: ReactNode }) {
  const [storageData, setItem] = useLocalStorage<StoredItemSettings>(
    storageKey,
    defaultItemSettingsValue
  );

  // Memoized: context value must keep a stable identity or every consumer
  // re-renders on any provider render.
  const mergedSettings = useMemo(() => {
    const { tileStyle, ...stored } = storageData;
    // An old tile style becomes the accent edge settings that draw it,
    // until the user picks an accent edge.
    const legacy =
      tileStyle != null && stored.tileEdge == null
        ? LEGACY_TILE_STYLES[tileStyle]
        : undefined;
    return { ...defaultItemSettingsValue, ...legacy, ...stored };
  }, [storageData]);

  return (
    <itemSettings.StateContext.Provider value={mergedSettings}>
      <itemSettings.DispatchContext.Provider value={setItem}>
        {children}
      </itemSettings.DispatchContext.Provider>
    </itemSettings.StateContext.Provider>
  );
}
