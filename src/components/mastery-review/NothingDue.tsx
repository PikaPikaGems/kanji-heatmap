import type { UTCTimestamp } from "engine-contract";
import { UserNotice } from "@/components/common/UserNotice";
import { RecapTile } from "@/components/shared-practice";
import { useGetKanjiInfoFn } from "@/kanji-worker/kanji-worker-hooks";
import { nextReviewCopy } from "./next-due-copy";
import { useSuggestedKanji } from "./use-suggested-kanji";

/** Kanji to add to the review pile, as tiles that open their drawers. */
const SuggestedKanji = () => {
  const suggestions = useSuggestedKanji();
  const getInfo = useGetKanjiInfoFn();
  if (suggestions.length === 0) return null;

  return (
    <div
      key={suggestions.join("")}
      className="flex flex-col items-center gap-3 animate-fade-in-fast"
    >
      <p className="text-sm">
        How about adding {suggestions.length === 1 ? "this" : "one of these"} to
        your review pile?
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {suggestions.map((kanji) => (
          <RecapTile
            key={kanji}
            kanji={kanji}
            keyword={getInfo?.(kanji)?.keyword ?? "..."}
            correct={false}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Start screen with no card due: says so, shows when the next review is, and
 * suggests kanji to add to the review pile (not while saving is blocked,
 * since they couldn't be added).
 */
export const NothingDue = ({
  nextDueAt,
  canAdd,
}: {
  nextDueAt: UTCTimestamp | null | undefined;
  canAdd: boolean;
}) => {
  const nextReview = nextReviewCopy(nextDueAt);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-1">
        <UserNotice icon="🥳" className="text-base font-bold text-center">
          Nothing due right now.
        </UserNotice>
        {nextReview && (
          <p className="text-sm text-muted-foreground">{nextReview}</p>
        )}
      </div>
      {canAdd && <SuggestedKanji />}
    </div>
  );
};
