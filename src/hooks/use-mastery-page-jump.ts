import { useUrlLocation } from "@/hooks/routing-hooks";
import { notifyStorage } from "@/lib/storage";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { masteryPageMeta } from "@/lib/pages/nav-links";
import { useStorageValue } from "./use-storage-value";

const MASTERY_PAGE_JUMP_KEY = "mastery-page-opens-at-my-mastery";

/** Where a kanji drawer starts: at one of these sections, or at the top. */
const MASTERY_PAGE_JUMPS = ["mastery", "notes", "top"] as const;
export type MasteryPageJump = (typeof MASTERY_PAGE_JUMPS)[number];

const readMasteryPageJump = (): MasteryPageJump => {
  const stored = localStorage.getItem(MASTERY_PAGE_JUMP_KEY);
  // Saved when this was an on/off switch ("on" is the default below).
  if (stored === "off") return "top";
  return MASTERY_PAGE_JUMPS.find((jump) => jump === stored) ?? "mastery";
};

const saveMasteryPageJump = (next: MasteryPageJump) => {
  localStorage.setItem(MASTERY_PAGE_JUMP_KEY, next);
  notifyStorage(MASTERY_PAGE_JUMP_KEY);
};

/**
 * User Preferences → Presentation: on /mastery, the kanji drawer opens at "My
 * Mastery" (the default) or "My Memory Notes", with both open and the other
 * sections closed, or at the top, as on every other page. Stays in sync
 * across hook instances and tabs.
 */
export const useMasteryPageJump = () => {
  const jump = useStorageValue(
    readMasteryPageJump,
    (key) => key === MASTERY_PAGE_JUMP_KEY
  );
  return [jump, saveMasteryPageJump] as [
    MasteryPageJump,
    (next: MasteryPageJump) => void,
  ];
};

/**
 * Where a kanji drawer opening now starts. Always the top in builds without
 * the study engine, whose drawer has neither section.
 */
export const useDrawerStart = (): MasteryPageJump => {
  const [jump] = useMasteryPageJump();
  const location = useUrlLocation();
  const status = useAccountStatus();
  if (location !== masteryPageMeta.href || isAccountUiHidden(status)) {
    return "top";
  }
  return jump;
};
