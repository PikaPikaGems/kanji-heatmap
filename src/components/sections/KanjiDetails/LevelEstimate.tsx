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
 * "~48 days to Growing, ~400 days to Mastered. Age: 34 days" for a reviewed
 * card, naming only the levels it can still reach. Loads ts-fsrs for the
 * forecast, so it is a lazy component.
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
  // The next level and Mastered, which are the same one for a Mature card.
  const ahead = [level + 1, MASTERED_LEVEL].filter(
    (next, i, all) => all.indexOf(next) === i
  );
  const days = settings ? forecastLevels(card, settings, ahead, now) : [];
  const estimates = ahead.flatMap((next, i) => {
    const wait = days[i];
    if (wait == null) return [];
    const left = countDays(Math.max(1, Math.ceil(wait)));
    return `~${left} to ${MASTERY_LEVEL_LABELS[next]}`;
  });

  return (
    <div className="animate-fade-in-fast">
      <FieldLabel
        label={[estimates.join(", "), age].filter(Boolean).join(". ")}
        title={estimates.length > 0 ? "Time to level up" : "Age"}
        definition={estimates.length > 0 ? ESTIMATE_DEFINITION : AGE_DEFINITION}
      />
    </div>
  );
};

export default LevelEstimate;
