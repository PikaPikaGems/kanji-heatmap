import { useUrlLocation } from "@/hooks/routing-hooks";
import { notifyStorage } from "@/lib/storage";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { masteryPageMeta } from "@/lib/pages/nav-links";
import { useStorageValue } from "./use-storage-value";

const OPEN_AT_MASTERY_KEY = "mastery-page-opens-at-my-mastery";

const readOpenAtMastery = () =>
  localStorage.getItem(OPEN_AT_MASTERY_KEY) !== "off";

/**
 * User Preferences → Presentation: on /mastery, the kanji drawer opens at "My
 * Mastery", with "My Memory Notes" under it open in View Mode and the other
 * sections closed (on by default). Off, it opens as on every other page. Stays
 * in sync across hook instances and tabs.
 */
export const useOpenAtMastery = (): [boolean, (next: boolean) => void] => {
  const enabled = useStorageValue(
    readOpenAtMastery,
    (key) => key === OPEN_AT_MASTERY_KEY
  );

  const setEnabled = (next: boolean) => {
    localStorage.setItem(OPEN_AT_MASTERY_KEY, next ? "on" : "off");
    notifyStorage(OPEN_AT_MASTERY_KEY);
  };

  return [enabled, setEnabled];
};

/**
 * Whether a kanji drawer opening now opens at "My Mastery". Never in builds
 * without the study engine, whose drawer has no such section.
 */
export const useDrawerOpensAtMastery = (): boolean => {
  const [enabled] = useOpenAtMastery();
  const location = useUrlLocation();
  const status = useAccountStatus();
  return (
    enabled && location === masteryPageMeta.href && !isAccountUiHidden(status)
  );
};
