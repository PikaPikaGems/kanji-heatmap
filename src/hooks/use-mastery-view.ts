import { notifyStorage } from "@/lib/storage";
import { useStorageValue } from "./use-storage-value";

const MASTERY_VIEW_KEY = "kanji-mastery-view";

export const MASTERY_VIEWS = ["panels", "table"] as const;
export type MasteryView = (typeof MASTERY_VIEWS)[number];

const readMasteryView = (): MasteryView => {
  const stored = localStorage.getItem(MASTERY_VIEW_KEY);
  return MASTERY_VIEWS.find((view) => view === stored) ?? "panels";
};

const saveMasteryView = (next: MasteryView) => {
  localStorage.setItem(MASTERY_VIEW_KEY, next);
  notifyStorage(MASTERY_VIEW_KEY);
};

/**
 * User Preferences → Presentation → "My Mastery": how the kanji details show
 * a kanji's mastery ("panels" by default). Stays in sync across hook
 * instances and tabs via useStorageValue.
 */
export const useMasteryView = () => {
  const view = useStorageValue(
    readMasteryView,
    (key) => key === MASTERY_VIEW_KEY
  );
  return [view, saveMasteryView] as [MasteryView, (next: MasteryView) => void];
};
