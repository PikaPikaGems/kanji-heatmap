import type { CardProgress } from "engine-contract";
import { forecastLevels } from "@/lib/engine/level-forecast";
import {
  bandEmoji,
  levelDays,
  MASTERED_LEVEL,
  MASTERY_LEVEL_LABELS,
  masteryLevel,
} from "@/lib/engine/mastery-metrics";
import { snapshotValue } from "@/lib/engine/store-cache";
import { useEngineQuery } from "@/lib/engine/use-engine-query";
import { FieldLabel } from "./ProgressFieldParts";

const countDays = (days: number) =>
  `${days.toLocaleString()} ${days === 1 ? "day" : "days"}`;

const ageLabel = (ageDays: number) =>
  `Age: ${ageDays < 1 ? "under 1 day" : countDays(Math.floor(ageDays))}`;

const AGE_DEFINITION = "Age is how long ago you first reviewed it.";

const ESTIMATE_DEFINITION = (
  <>
    <p className="mb-2">
      These are estimates if you remember it at every review. Forgetting it
      pushes them back.
    </p>
    <p>{AGE_DEFINITION}</p>
  </>
);

/**
 * Two lines on how far a reviewed card is: "Keep going! ~48 days to Growing",
 * then "~400 to Mastered. Age: 34 days", naming only the levels it can still
 * reach. Loads ts-fsrs for the forecast, so it is a lazy component.
 */
const LevelEstimate = ({ card, now }: { card: CardProgress; now: number }) => {
  const query = useEngineQuery("reviews.settings.watchCurrent", (api) =>
    api.reviews.settings.watchCurrent()
  );
  if (query.status === "loading") return null;

  const level = masteryLevel(card, now);
  const age = ageLabel(levelDays(card, now).ageDays);
  if (level === MASTERED_LEVEL) {
    return (
      <div className="animate-fade-in-fast">
        <p className="font-bold">You&apos;ve mastered it! {bandEmoji(level)}</p>
        <FieldLabel label={age} title="Age" definition={AGE_DEFINITION} />
      </div>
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
        <b>Keep going!</b>
        {toNext != null &&
          ` ~${countDays(toNext)} to ${MASTERY_LEVEL_LABELS[level + 1]}`}
      </p>
      <FieldLabel
        label={
          showMastered
            ? `~${toMastered.toLocaleString()} to ${MASTERY_LEVEL_LABELS[MASTERED_LEVEL]}. ${age}`
            : age
        }
        title={toNext != null ? "Time to level up" : "Age"}
        definition={toNext != null ? ESTIMATE_DEFINITION : AGE_DEFINITION}
      />
    </div>
  );
};

export default LevelEstimate;
