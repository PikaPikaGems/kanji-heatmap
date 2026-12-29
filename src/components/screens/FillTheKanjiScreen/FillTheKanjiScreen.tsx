import { useState } from "react";
import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { useAllSetBatchStats } from "@/hooks/use-all-set-batch-stats";
import { PracticeShell } from "@/components/shared-practice";
import KanjiDrawerGlobal from "@/components/screens/ListScreen/Drawer/KanjiDrawerGlobal";
import { fillTheKanjiPageMeta } from "@/lib/pages/practice-pages";
import {
  type SaveError,
  useActivityRecorder,
} from "@/lib/engine/use-activity-recorder";
import {
  useRememberEndScreen,
  useRestoredEndScreen,
} from "@/hooks/use-remembered-end-screen";
import {
  batchLabel,
  isValidBatch,
  setLabel,
  totalBatchCount,
} from "@/lib/fill-the-kanji/batches";
import { batchCompletedRecord } from "@/lib/fill-the-kanji/activity";
import { countAllPlayedBatches } from "@/lib/fill-the-kanji/progress";
import { InitialScreen } from "./InitialScreen";
import { Game } from "./Game";
import { EndSession } from "./EndSession";
import { ItemResult } from "./types";
import { useFillTheKanjiSettings } from "./use-fill-the-kanji-settings";

type Phase = "initial" | "playing" | "ended";

/** What the end screen needs to show again after a reload. */
type EndedBatch = {
  setId: string;
  batch: number;
  progress: number;
  results: ItemResult[];
  saveError: SaveError | null;
};

const GAME = "fill_the_kanji";

const FillTheKanjiScreen = () => {
  useHtmlDocumentTitle(fillTheKanjiPageMeta.heading);

  const { settings, setId, batch, selectBatch, linksElsewhere } =
    useFillTheKanjiSettings();
  const saved = useRestoredEndScreen<EndedBatch>(GAME);
  // A link to another batch opens that one, not the last one's results.
  const [restored] = useState(
    saved?.setId === setId && saved.batch === batch && !linksElsewhere
      ? saved
      : null
  );
  const recorder = useActivityRecorder(restored?.saveError);
  const allStats = useAllSetBatchStats();
  const [phase, setPhase] = useState<Phase>(restored ? "ended" : "initial");
  const [progress, setProgress] = useState(restored?.progress ?? 0);
  const [results, setResults] = useState<ItemResult[] | null>(
    restored?.results ?? null
  );
  // Bumped per start so "Retry Mistakes" remounts the game with new blanks.
  const [playKey, setPlayKey] = useState(0);
  // Sentences being retried; null while playing a full batch. A retry isn't
  // a batch attempt, so it isn't recorded in the stats.
  const [retryJp, setRetryJp] = useState<string[] | null>(null);

  const ended: EndedBatch | null =
    phase === "ended" && results
      ? { setId, batch, progress, results, saveError: recorder.saveError }
      : null;
  useRememberEndScreen(GAME, ended);

  const headerProgress =
    phase === "initial"
      ? ((allStats ? countAllPlayedBatches(allStats) : 0) / totalBatchCount()) *
        100
      : progress;

  const play = (onlyJp: string[] | null = null) => {
    recorder.startRound();
    setRetryJp(onlyJp);
    setProgress(0);
    setResults(null);
    setPlayKey((k) => k + 1);
    setPhase("playing");
  };

  const goToInitial = () => {
    setProgress(0);
    setPhase("initial");
  };

  const finishBatch = (batchResults: ItemResult[]) => {
    if (retryJp == null) {
      void recorder.recordRound(batchCompletedRecord(setId, batch));
    }
    setResults(batchResults);
    setPhase("ended");
  };

  const startSelectedBatch = () => {
    // Pin the shown batch: until one is remembered it follows the first
    // unplayed batch, which moves on as soon as this one is saved.
    selectBatch(setId, batch);
    play();
  };

  const nextBatch = batch + 1;
  const startNextBatch = isValidBatch(setId, nextBatch)
    ? () => {
        selectBatch(setId, nextBatch);
        play();
      }
    : null;

  return (
    <>
      <PracticeShell progress={headerProgress}>
        {phase === "initial" && (
          <div key="initial" className="h-full animate-fade-in">
            <InitialScreen onStart={startSelectedBatch} />
          </div>
        )}

        {phase === "playing" && (
          <div key={`playing-${playKey}`} className="h-full animate-fade-in">
            <Game
              setId={setId}
              batch={batch}
              onlyJp={retryJp}
              settings={settings}
              onProgress={setProgress}
              onComplete={finishBatch}
              onEnd={goToInitial}
            />
          </div>
        )}

        {phase === "ended" && results && (
          <div key="ended" className="h-full animate-fade-in">
            <EndSession
              results={results}
              batchLabel={`${setLabel(setId)} · Batch ${batchLabel(batch)}`}
              saveError={recorder.saveError}
              onRetryMistakes={() =>
                play(results.filter((r) => !r.correct).map((r) => r.item.jp))
              }
              onNextBatch={startNextBatch}
              onEnd={goToInitial}
            />
          </div>
        )}
      </PracticeShell>

      {phase === "ended" && <KanjiDrawerGlobal />}
    </>
  );
};

export default FillTheKanjiScreen;
