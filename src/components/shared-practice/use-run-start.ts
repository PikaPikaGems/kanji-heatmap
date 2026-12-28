import { useEnterAction } from "@/hooks/use-enter-action";
import type { PracticeActivityType } from "@/lib/practice/activity";
import { filtersKeyOf, readSavedRun, resumableRun } from "./saved-run";
import type { DeckFilterSettings, PracticeItem } from "./types";

/** Starts a run: the deck, its filters, and where to start (when continuing). */
export type StartRun = (
  deck: PracticeItem[],
  filtersKey: string,
  startAt?: number
) => void;

/**
 * A practice start screen's two ways in: a new run on today's deck, or the
 * saved unfinished run, when there is one. Enter picks Continue when it's
 * offered, else Start.
 */
export const useRunStart = ({
  activityType,
  filters,
  deck,
  canStart,
  onStart,
}: {
  activityType: PracticeActivityType;
  filters: DeckFilterSettings;
  deck: PracticeItem[];
  canStart: boolean;
  onStart: StartRun;
}) => {
  const filtersKey = filtersKeyOf(filters);
  const run = canStart
    ? resumableRun(activityType, readSavedRun(activityType), filters, deck)
    : null;
  const start = () => onStart(deck, filtersKey);
  const resume = run && {
    left: run.deck.length - run.startAt,
    onContinue: () => onStart(run.deck, filtersKey, run.startAt),
  };

  useEnterAction(canStart ? (resume?.onContinue ?? start) : null, canStart);

  return { start, resume };
};
