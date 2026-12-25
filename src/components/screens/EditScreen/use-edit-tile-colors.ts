import { useLocalStorage } from "@/hooks/use-local-storage";

const STORAGE_KEY = "edit-bookmarks-settings";

export type EditTileColors = "frequency" | "mastery";

const DEFAULTS: { tileColors: EditTileColors } = { tileColors: "frequency" };

/** What the tile colors on /bookmarks/edit mean, remembered on this device. */
export const useEditTileColors = (): [
  EditTileColors,
  (next: EditTileColors) => void,
] => {
  const [settings, dispatch] = useLocalStorage(STORAGE_KEY, DEFAULTS);
  return [
    settings.tileColors === "mastery" ? "mastery" : "frequency",
    (next) => dispatch("tileColors", next),
  ];
};
