import { getHeatmapMetricLabel } from "@/lib/engine/mastery-heatmap-metrics";
import { useHeatmapMetric } from "./use-heatmap-metric";

/** Which metric colors the tiles, in the item count badge's style. */
export const MasteryMetricBadge = () => {
  const [metric] = useHeatmapMetric();

  return (
    // The item count badge keeps its width; this one is cut short if needed.
    <div className="min-w-0 truncate px-2 py-0.5 text-xs font-extrabold bg-opacity-75 border rounded-full bg-background">
      {getHeatmapMetricLabel(metric)}
    </div>
  );
};
