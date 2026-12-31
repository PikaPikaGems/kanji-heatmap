import type { CardProgress } from "engine-contract";
import { forecastLevels } from "@/lib/engine/level-forecast";
import {
  MASTERED_LEVEL,
  MASTERY_LEVEL_LABELS,
  masteryLevel,
} from "@/lib/engine/mastery-metrics";
import { snapshotValue } from "@/lib/engine/store-cache";
import { useEngineQuery } from "@/lib/engine/use-engine-query";
import { countDays } from "./progress-fields";

/**
 * How far a reviewed card is: "~48 days to Growing", then "~400 to Mastered", naming only the levels it can still reach. Loads ts-fsrs for the
 * forecast, so it is a lazy component.
 */
const LevelEstimate = ({ card, now }: { card: CardProgress; now: number }) => {
  const query = useEngineQuery("reviews.settings.watchCurrent", (api) =>
    api.reviews.settings.watchCurrent()
  );
  if (query.status === "loading") return null;

  const level = masteryLevel(card, now);
  if (level === MASTERED_LEVEL) {
    return (
      <p className="font-bold animate-fade-in-fast">
        You&apos;ve mastered it! 🎉
      </p>
    );
  }

  const settings = snapshotValue(query);
  const [toNext, toMastered] = settings
    ? forecastLevels(card, settings, [level + 1, MASTERED_LEVEL], now).map(
        (days) => (days != null ? Math.max(1, Math.ceil(days)) : null)
      )
    : [];
  // For a Mature card the next level is Mastered: named once.
  const showMastered = toMastered != null && level + 1 < MASTERED_LEVEL;

  return (
    <div className="animate-fade-in-fast">
      <p>
        {toNext != null
          ? `~${countDays(toNext)} to ${MASTERY_LEVEL_LABELS[level + 1]}`
          : "Keep going!"}
      </p>
      {showMastered && (
        <p className="text-muted-foreground">
          {`~${toMastered.toLocaleString()} to ${MASTERY_LEVEL_LABELS[MASTERED_LEVEL]}`}
        </p>
      )}
    </div>
  );
};

export default LevelEstimate;
