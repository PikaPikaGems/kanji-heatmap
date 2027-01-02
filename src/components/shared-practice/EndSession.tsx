import type { SaveError } from "@/lib/engine/use-activity-recorder";
import { useMemo } from "react";
import { ProgressNotSavedNotice } from "@/components/dependent/account/ProgressNotSavedNotice";
import { useEnterAction } from "@/hooks/use-enter-action";
import { pickEndCheer } from "@/lib/practice-cheers";
import { Link } from "@/components/dependent/routing/router-adapter";
import { URL_PARAMS } from "@/lib/settings/url-params";
import { dedupe, percent } from "@/lib/utils";
import { Stat } from "./CountUpStat";
import { EndScreenLayout } from "./EndScreenLayout";
import { PracticeSessionResult } from "./types";
import { RoundRecap, type RoundRecapTile } from "./RoundRecap";
import { DeckProgress, type DeckProgressValue } from "./DeckProgress";

const CONTINUE_KEYS = ["Enter", " "] as const;

/** Home-screen search listing the given kanji, in the order given. */
const multiKanjiSearchHref = (kanji: string[]) => {
  const params = new URLSearchParams({
    [URL_PARAMS.textSearch.type]: "multi-kanji",
    [URL_PARAMS.textSearch.text]: kanji.join(""),
  });
  return `/?${params.toString()}`;
};

/**
 * One recap tile per kanji, though a round can ask two of its words (Extra
 * Words). It counts as correct only when every one of them was.
 */
const toKanjiTiles = (results: PracticeSessionResult[]): RoundRecapTile[] => {
  const tiles = new Map<string, RoundRecapTile>();
  for (const { kanji, keyword, correct } of results) {
    const missed = !correct || tiles.get(kanji)?.result === "incorrect";
    const result = missed ? "incorrect" : "correct";
    tiles.set(kanji, { kanji, keyword, result });
  }
  return [...tiles.values()];
};

export const EndSession = ({
  results,
  hasMore,
  wordsCleared,
  saveError,
  progress,
  onNext,
  onEnd,
}: {
  results: PracticeSessionResult[];
  /** False when every word in the deck has been answered correctly. */
  hasMore: boolean;
  /** Total words in the filtered deck (used on the final complete screen). */
  wordsCleared: number;
  /** Why the finished round couldn't be saved, if it couldn't. */
  saveError: SaveError | null;
  /** How far through the deck; omit for games without one. */
  progress?: DeckProgressValue;
  onNext: () => void;
  onEnd: () => void;
}) => {
  const cheer = useMemo(() => pickEndCheer(), []);
  const correctCount = results.filter((r) => r.correct).length;
  const accuracy = percent(correctCount, results.length, 100);

  useEnterAction(hasMore ? onNext : onEnd, true, CONTINUE_KEYS);
  useEnterAction(onEnd, true, ["Escape"]);

  if (!hasMore) {
    // `results` is the whole run here, so this covers every round.
    const forgottenKanji = dedupe(
      results.filter((r) => !r.correct).map((r) => r.kanji)
    );

    return (
      <EndScreenLayout
        cheer={cheer}
        subtitle="All words complete"
        headingExtra={progress && <DeckProgress {...progress} />}
        stats={
          <>
            <Stat value={accuracy} unit="%" label="Accuracy" />
            <Stat value={wordsCleared} unit="" label="Words cleared" />
            <Stat value={results.length} unit="" label="Attempts" />
          </>
        }
        onEnd={onEnd}
        notice={<ProgressNotSavedNotice saveError={saveError} />}
      >
        {forgottenKanji.length > 0 && (
          <Link
            href={multiKanjiSearchHref(forgottenKanji)}
            className="text-sm font-bold underline underline-offset-4 text-muted-foreground hover:text-foreground"
          >
            View {forgottenKanji.length} kanji you forgot
          </Link>
        )}
      </EndScreenLayout>
    );
  }

  return (
    <RoundRecap
      cheer={cheer}
      subtitle={`${correctCount}/${results.length} correct this round`}
      tiles={toKanjiTiles(results)}
      progress={progress}
      onContinue={onNext}
      onEnd={onEnd}
      notice={<ProgressNotSavedNotice saveError={saveError} />}
    />
  );
};
