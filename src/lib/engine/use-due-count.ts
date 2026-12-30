import { useEffect, useState } from "react";
import type { CardType } from "engine-contract";
import { ALL_CARD_TYPES } from "./card-types";
import { useSteadyAccountStatus } from "./use-account-status";
import { useEngineApi } from "./use-engine-query";
import { useSteadyReviewPile } from "./use-review-pile";

const POLL_MS = 60_000;

const refreshSignal = new EventTarget();

/** Re-checks the due counts everywhere now, e.g. after grading a card. */
export const refreshDueCounts = () =>
  refreshSignal.dispatchEvent(new Event("refresh"));

export type DueCounts = Record<CardType, number>;

/**
 * Cards due right now, per card type. `null` until the first count arrives and
 * whenever there is no active account (so callers show nothing).
 *
 * `getDueCount` is a one-shot snapshot and the engine has no due timer, so it
 * is re-checked when the review pile changes, when the tab regains focus or
 * becomes visible, on `refreshDueCounts()`, and every minute.
 */
export const useDueCount = (): DueCounts | null => {
  const api = useEngineApi();
  // Steady: a sync checks the account again, and the counts would blink.
  const account = useSteadyAccountStatus();
  const pile = useSteadyReviewPile();
  const [counts, setCounts] = useState<DueCounts | null>(null);
  const active = account.kind === "active";

  // Effect needed: subscribes to window focus / document visibility and the
  // refresh signal, and runs a poll timer, none of which can be derived
  // during render; `pile` is a re-run trigger only (a new snapshot means a
  // card's schedule changed).
  useEffect(() => {
    if (!api || !active) return;

    let cancelled = false;
    const refresh = () => {
      void Promise.all(
        ALL_CARD_TYPES.map((cardType) => api.reviews.getDueCount(cardType))
      ).then((results) => {
        if (cancelled) return;
        setCounts((prev) => {
          // A count that couldn't be read keeps its last value.
          const next = Object.fromEntries(
            ALL_CARD_TYPES.map((cardType, i) => {
              const result = results[i];
              return [
                cardType,
                result.ok ? result.value : (prev?.[cardType] ?? 0),
              ];
            })
          ) as DueCounts;
          return prev && ALL_CARD_TYPES.every((t) => prev[t] === next[t])
            ? prev
            : next;
        });
      });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") refresh();
    };

    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibilityChange);
    refreshSignal.addEventListener("refresh", refresh);
    const timer = window.setInterval(refresh, POLL_MS);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      refreshSignal.removeEventListener("refresh", refresh);
      window.clearInterval(timer);
    };
  }, [api, active, pile]);

  return active ? counts : null;
};

/** Cards due across every card type; 0 while unknown. */
export const totalDue = (counts: DueCounts | null): number =>
  counts ? counts.reading + counts.secondaryReading + counts.writing : 0;
