import {
  ATTEMPT_COUNT_SCALE_LABELS,
  ATTEMPT_COUNT_SCALES,
} from "@/lib/activity";
import { useAttemptCountScale } from "@/hooks/use-attempt-count-scale";
import { BrightnessOptions } from "./BrightnessOptions";

/** Popover section: how attempt counts map to cell brightness. */
export const AttemptCountScaleOptions = () => {
  const [scale, setScale] = useAttemptCountScale();
  return (
    <BrightnessOptions
      title="Attempt count brightness"
      options={ATTEMPT_COUNT_SCALES}
      labels={ATTEMPT_COUNT_SCALE_LABELS}
      value={scale}
      onChange={setScale}
    />
  );
};
