import { useState } from "react";
import type { CardType } from "engine-contract";
import { NoticeAction, UserNotice } from "@/components/common/UserNotice";
import { useLocation } from "@/components/dependent/routing/router-hooks";
import { RoundRecap } from "@/components/shared-practice";
import { useEnterAction } from "@/hooks/use-enter-action";
import { useOpenedParam, useSetOpenedParam } from "@/hooks/routing-hooks";
import { ALL_CARD_TYPES, CARD_TYPE_LABELS } from "@/lib/engine/card-types";
import { type DueCounts, useDueCount } from "@/lib/engine/use-due-count";
import { MASTERY_GAME_HREFS } from "@/lib/pages/mode-nav-links";
import { dashboardPageMeta } from "@/lib/pages/nav-links";
import { pickEndCheer } from "@/lib/practice-cheers";
import { nextDueCopy } from "./next-due-copy";
import type { MasteryResult, SaveFailure } from "./use-mastery-session";
import { UnsavedAnswersDialog } from "./UnsavedAnswersDialog";
import { useNextDueAt } from "./use-next-due-at";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

const CONTINUE_KEYS = ["Enter", " "] as const;

/**
 * The next card type with reviews due, in the app's order from the one just
 * played and around: after Writing, Reading I then Reading II.
 */
const nextDueType = (
  counts: DueCounts | null,
  played: CardType
): CardType | undefined => {
  const start = ALL_CARD_TYPES.indexOf(played) + 1;
  const others = [
    ...ALL_CARD_TYPES.slice(start),
    ...ALL_CARD_TYPES.slice(0, start - 1),
  ];
  return others.find((cardType) => counts && counts[cardType] > 0);
};

/**
 * End of a mastery round, laid out like the practice games' round recap: the
 * round's kanji as tiles, bordered by the rating each got. With nothing more
 * due here, it offers the next mastery game that has reviews; leaving then
 * (or "Done", when no game has any) goes to the dashboard.
 */
export const MasteryEndScreen = ({
  results,
  reviewError,
  saveError,
  saveFailures,
  cardType,
  moreDue,
  reviewed,
  onMore,
  onDone,
}: {
  results: MasteryResult[];
  reviewError?: string;
  /** Set when a grade could not be saved. */
  saveError: string | null;
  /** The grades behind `saveError`, for the "View more" report. */
  saveFailures: SaveFailure[];
  cardType: CardType;
  /** Cards still due right now. */
  moreDue: number;
  /** Cards reviewed since the start screen, now and before this round. */
  reviewed: { now: number; before: number };
  onMore: () => void;
  onDone: () => void;
}) => {
  const [cheer] = useState(pickEndCheer);
  const [reportOpen, setReportOpen] = useState(false);
  const openedKanji = useOpenedParam();
  const setOpenedKanji = useSetOpenedParam();
  const nextDueAt = useNextDueAt(cardType);
  const due = useDueCount();
  const [, setLocation] = useLocation();
  const canContinue = moreDue > 0 && !reviewError;
  // What interrupted the round (`reviewError`) would stop the other games too.
  const isFinished = moreDue === 0 && !reviewError;
  const nextType = isFinished ? nextDueType(due, cardType) : undefined;

  // A tile can open the kanji drawer; don't carry it into the next screen.
  const more = () => {
    setOpenedKanji(null);
    onMore();
  };
  const done = () => {
    if (isFinished) {
      setLocation(dashboardPageMeta.href);
      return;
    }
    setOpenedKanji(null);
    onDone();
  };
  const goToNextGame = nextType
    ? () => setLocation(MASTERY_GAME_HREFS[nextType])
    : undefined;
  const onContinue = canContinue ? more : goToNextGame;

  const subtitle = () => {
    if (moreDue > 0) return `${moreDue} more due now`;
    if (due && nextType) {
      return `${CARD_TYPE_LABELS[cardType]} is done. ${due[nextType]} due in ${CARD_TYPE_LABELS[nextType]}`;
    }
    return nextDueCopy(nextDueAt);
  };

  // While a tile's drawer or the report is open, Enter and Escape belong to it.
  const overlayOpen = openedKanji != null || reportOpen;
  useEnterAction(onContinue ?? done, !overlayOpen, CONTINUE_KEYS);
  useEnterAction(done, !overlayOpen, ["Escape"]);

  return (
    <RoundRecap
      cheer={cheer}
      subtitle={subtitle()}
      tiles={results.map(({ kanji, keyword, rating }) => ({
        kanji,
        keyword,
        correct: rating !== "again",
        rating,
      }))}
      progress={{
        seen: reviewed.now,
        seenBefore: reviewed.before,
        total: reviewed.now + moreDue,
      }}
      onContinue={onContinue}
      continueLabel={nextType && `Continue to ${CARD_TYPE_LABELS[nextType]}`}
      onEnd={done}
      notice={
        (reviewError || saveError) && (
          <>
            <UserNotice className={cn("text-center", cnWarningText)}>
              {reviewError}
              {saveError && (
                <>
                  {reviewError && " "}
                  Some answers weren&apos;t saved.{" "}
                  <NoticeAction onClick={() => setReportOpen(true)}>
                    View more
                  </NoticeAction>
                </>
              )}
            </UserNotice>
            <UnsavedAnswersDialog
              open={reportOpen}
              cardType={cardType}
              failures={saveFailures}
              onClose={() => setReportOpen(false)}
            />
          </>
        )
      }
    />
  );
};
