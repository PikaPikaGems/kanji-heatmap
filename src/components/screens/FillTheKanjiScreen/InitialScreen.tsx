import { PracticeButton } from "@/components/ui/practice-button";
import { NoteCard, NoteStat, NoteStatGrid } from "@/components/common/NoteCard";
import { ResponsiveSelect } from "@/components/common/ResponsiveSelect";
import {
  PracticeBottomBar,
  RadioRow,
  SessionOptions,
  SoundAfterAnswering,
  sessionSummary,
} from "@/components/shared-practice";
import { LeavePractice } from "@/components/shared-practice/EndSessionButton";
import { cnSectionHeading } from "@/lib/generic-cn";
import { LevelGridSelector } from "@/components/shared-practice/LevelGridSelector";
import { useEnterAction } from "@/hooks/use-enter-action";
import { useCoarsePointer } from "@/hooks/use-coarse-pointer";
import { useAllSetBatchStats } from "@/hooks/use-all-set-batch-stats";
import { SaveProgressHint } from "@/components/dependent/account/SaveProgressHint";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { fillTheKanjiPageMeta } from "@/lib/pages/practice-pages";
import {
  FILL_THE_KANJI_SETS,
  FillTheKanjiSetId,
} from "@/lib/fill-the-kanji/sets";
import {
  isFillTheKanjiSetId,
  levelCount,
  levelOfBatch,
  positionInLevel,
  batchCount,
  batchFromLevelAndPos,
  batchLabel,
  batchRowRange,
  batchesInLevel,
  BATCHES_PER_LEVEL,
  setRowCount,
  totalBatchCount,
} from "@/lib/fill-the-kanji/batches";
import {
  AllSetBatchStats,
  SetBatchStats,
  countAllPlayedBatches,
  countPlayedBatches,
} from "@/lib/fill-the-kanji/progress";
import {
  DEFAULT_TILE_COUNT,
  isTileCount,
  TILE_COUNT_OPTIONS,
  TileCount,
} from "@/lib/fill-the-kanji/puzzle";
import { formatLastAttemptedDay } from "@/lib/fill-the-kanji/format";
import { useFillTheKanjiSettings } from "./use-fill-the-kanji-settings";
import { modeOf } from "./constants";
import { FillTheKanjiMode } from "./types";

/** Same select as the Sorting and Filtering modal: options with descriptions. */
const SetSelect = ({
  selected,
  allStats,
  onSelect,
}: {
  selected: FillTheKanjiSetId;
  /** Null when progress isn't available (logged out, loading). */
  allStats: AllSetBatchStats | null;
  onSelect: (setId: FillTheKanjiSetId) => void;
}) => (
  <ResponsiveSelect
    label="Challenge Set"
    isLabelSrOnly
    value={selected}
    onChange={(v) => {
      if (isFillTheKanjiSetId(v)) onSelect(v);
    }}
    options={FILL_THE_KANJI_SETS.map(({ id, label }) => ({
      value: id,
      label,
      description: `${setRowCount(id).toLocaleString()} sentences${
        allStats
          ? ` · ${countPlayedBatches(allStats.get(id) ?? {})}/${batchCount(id)} batches played`
          : ""
      }`,
    }))}
  />
);

const BatchSummary = ({
  setId,
  batch,
  setStats,
}: {
  setId: FillTheKanjiSetId;
  batch: number;
  /** This set's stats; null when progress isn't available (logged out, loading). */
  setStats: SetBatchStats | null;
}) => {
  const [start, end] = batchRowRange(setId, batch);
  const stats = setStats?.[batch];
  // Unknown progress (logged out, loading) shows a dash, not "never played".
  const unplayed = setStats ? "Not played yet" : "—";
  return (
    <NoteCard
      title={`Batch ${batchLabel(batch)} (#${batch})`}
      collapsible={false}
    >
      <NoteStatGrid>
        <NoteStat
          label="Items"
          value={`${start + 1}–${end}`}
          sub={`of ${setRowCount(setId).toLocaleString()}`}
        />
        <NoteStat label="Attempts" value={stats?.attemptCount ?? "—"} />
        <NoteStat
          label="Last played"
          value={
            stats ? formatLastAttemptedDay(stats.lastAttemptDate) : unplayed
          }
        />
      </NoteStatGrid>
    </NoteCard>
  );
};

const TileCountPicker = ({
  current,
  onChange,
}: {
  current: TileCount;
  onChange: (count: TileCount) => void;
}) => (
  <fieldset className="flex flex-wrap items-center gap-y-1 text-left">
    <legend className="sr-only">Number of choices</legend>
    <span className="pr-4 text-sm" aria-hidden>
      Number of choices:
    </span>
    {TILE_COUNT_OPTIONS.map((count) => (
      <RadioRow
        key={count}
        name="tile-count"
        value={String(count)}
        current={String(current)}
        label={String(count)}
        onChange={() => onChange(count)}
      />
    ))}
  </fieldset>
);

const MODES: { value: FillTheKanjiMode; label: string; description: string }[] =
  [
    {
      value: "listening",
      label: "🎧 Listening",
      description: "Reads each sentence aloud · English starts blurred",
    },
    {
      value: "translating",
      label: "📖 Translating",
      description: "Tap the speaker to hear it · English shown",
    },
  ];

const ModePicker = ({
  current,
  onChange,
}: {
  current: FillTheKanjiMode;
  onChange: (mode: FillTheKanjiMode) => void;
}) => (
  <fieldset className="flex flex-col gap-2 text-left">
    <legend className="pb-2 text-sm">Mode:</legend>
    {MODES.map(({ value, label, description }) => (
      <RadioRow
        key={value}
        name="fill-the-kanji-mode"
        value={value}
        current={current}
        label={label}
        description={description}
        onChange={onChange}
      />
    ))}
  </fieldset>
);

const Key = ({ children }: { children: string }) => (
  <kbd className="px-1.5 py-0.5 font-mono text-[11px] border rounded bg-muted">
    {children}
  </kbd>
);

export const InitialScreen = ({ onStart }: { onStart: () => void }) => {
  const { settings, setId, batch, setSetting, selectSet, selectBatch } =
    useFillTheKanjiSettings();
  const allStats = useAllSetBatchStats();
  const setStats = allStats?.get(setId) ?? null;
  const loggedIn = useAccountStatus().kind === "active";

  useEnterAction(onStart);
  const isCoarsePointer = useCoarsePointer();
  const mode = modeOf(settings);
  const tileCount = isTileCount(settings.tileCount)
    ? settings.tileCount
    : DEFAULT_TILE_COUNT;

  return (
    <div className="relative flex flex-col w-full h-full animate-fade-in">
      <LeavePractice />
      <div className="flex-1 min-h-0 px-4 overflow-auto">
        <div className="flex flex-col w-full max-w-md gap-8 py-6 mx-auto">
          <div className="flex flex-col items-center gap-1 px-6">
            <h1 className="pt-4 text-2xl font-bold text-center">
              {fillTheKanjiPageMeta.heading}
            </h1>
            <p className="text-sm text-center text-muted-foreground">
              {fillTheKanjiPageMeta.description}
            </p>
            {allStats && (
              <p className="text-xs font-bold text-muted-foreground tabular-nums">
                {countAllPlayedBatches(allStats)} of {totalBatchCount()} batches
                played
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 text-left">
            <h2 className={cnSectionHeading}>Challenge Set</h2>
            <SetSelect
              selected={setId}
              allStats={allStats}
              onSelect={selectSet}
            />
          </div>
          <LevelGridSelector
            levelCount={levelCount(setId)}
            itemsPerLevel={BATCHES_PER_LEVEL}
            levelSize={(level) => batchesInLevel(setId, level)}
            isDone={(level, pos) =>
              setStats?.[batchFromLevelAndPos(level, pos)] != null
            }
            level={levelOfBatch(batch)}
            position={positionInLevel(batch)}
            onSelect={(level, pos) =>
              selectBatch(setId, batchFromLevelAndPos(level, pos))
            }
            progressKnown={allStats != null || !loggedIn}
            levelHeading="Challenge"
            itemHeading="Batch"
          />
          <BatchSummary setId={setId} batch={batch} setStats={setStats} />

          <SessionOptions
            summary={[
              mode === "listening" ? "Listening" : "Translating",
              sessionSummary(settings.sound, [`${tileCount} choices`]),
            ].join(" · ")}
          >
            <ModePicker
              current={mode}
              onChange={(next) => setSetting("mode", next)}
            />
            <SoundAfterAnswering
              sound={settings.sound}
              onChange={(sound) => setSetting("sound", sound)}
              childrenSpeak={mode === "listening"}
            />
            <TileCountPicker
              current={tileCount}
              onChange={(count) => setSetting("tileCount", count)}
            />
            {!isCoarsePointer && (
              <p className="text-xs text-left text-muted-foreground">
                Tip: during a batch, press <Key>!</Key> to hear the sentence, or{" "}
                <Key>@</Key> to hear it slowly.
              </p>
            )}
          </SessionOptions>
        </div>
      </div>

      <PracticeBottomBar>
        <PracticeButton size="lg" onClick={onStart}>
          Start
        </PracticeButton>
        <SaveProgressHint />
      </PracticeBottomBar>
    </div>
  );
};
