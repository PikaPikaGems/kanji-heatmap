import { useState } from "react";
import { speedKatakanaPageMeta } from "@/lib/pages/practice-pages";
import { useCoarsePointer } from "@/hooks/use-coarse-pointer";
import { useHeatmapCellMetric } from "@/hooks/use-heatmap-cell-metric";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  useSpeedKatakanaAttempts,
  useSpeedKatakanaStats,
} from "@/hooks/use-speed-katakana-stats";
import { HEATMAP_METRIC_GRADIENT_LABELS } from "@/lib/activity";
import { DashboardPanel } from "./DashboardPanel";
import { SpeedKatakanaHeatmapGrid } from "./SpeedKatakanaHeatmapGrid";
import { SpeedKatakanaMetricOptions } from "./SpeedKatakanaMetricOptions";
import { SpeedKatakanaInputOptions } from "./SpeedKatakanaInputOptions";
import type {
  AllChallengeSetStats,
  PointerType,
} from "@/lib/speed-katakana/stats";
import { defaultCompact } from "./default-compact";
import { HeatmapLegendRow } from "./HeatmapLegendRow";
import { isQueryFailed } from "./is-query-failed";
import { LoadingInPlace } from "./LoadingInPlace";
import { QueryFallback } from "./QueryFallback";
import { useLiveOrEmpty } from "./use-live-or-empty";

const SETTINGS_KEY = "speed-katakana-heatmap-settings";
type HeatmapSettings = { compact: boolean };

const NO_STATS: AllChallengeSetStats = new Map();

const SpeedKatakanaHeatmapBody = () => {
  const devicePointer: PointerType = useCoarsePointer() ? "coarse" : "fine";
  // null until picked: follow this device's kind.
  const [picked, setPicked] = useState<PointerType | null>(null);
  const pointerType = picked ?? devicePointer;
  const attempts = useSpeedKatakanaAttempts();
  const allStats = useLiveOrEmpty(useSpeedKatakanaStats(pointerType), NO_STATS);
  const [metric] = useHeatmapCellMetric();
  const gradientLabels = HEATMAP_METRIC_GRADIENT_LABELS[metric];
  const [settings, setSetting] = useLocalStorage<HeatmapSettings>(
    SETTINGS_KEY,
    { compact: defaultCompact() }
  );
  const compact = settings.compact === true;

  if (!allStats && isQueryFailed(attempts)) {
    return <QueryFallback snapshots={[attempts]} skeleton={null} />;
  }

  return (
    <LoadingInPlace loading={!allStats}>
      <div
        key={`${compact ? "compact" : "wide"}-${pointerType}`}
        className="animate-fade-in"
      >
        <SpeedKatakanaHeatmapGrid
          allStats={allStats ?? NO_STATS}
          metric={metric}
          compact={compact}
        />
      </div>
      <SpeedKatakanaInputOptions
        value={pointerType}
        devicePointer={devicePointer}
        onChange={setPicked}
      />
      <SpeedKatakanaMetricOptions />
      <HeatmapLegendRow
        name="Speed Katakana"
        lessLabel={gradientLabels.less}
        moreLabel={gradientLabels.more}
        compact={compact}
        onCompactChange={(v) => setSetting("compact", v)}
      />
    </LoadingInPlace>
  );
};

export const SpeedKatakanaHeatmap = () => (
  <DashboardPanel title={speedKatakanaPageMeta.shortLabel}>
    <SpeedKatakanaHeatmapBody />
  </DashboardPanel>
);
