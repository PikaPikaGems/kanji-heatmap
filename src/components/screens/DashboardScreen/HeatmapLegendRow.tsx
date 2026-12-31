import { useId, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { GradientLegend } from "@/components/common/GradientLegend";
import type { FreqCategory } from "@/lib/freq/freq-category";
import { ChartSettingsPopover } from "./ChartSettingsPopover";

/** The Wide / Compact switch, plus any extra options. */
const HeatmapSettingsPopover = ({
  name,
  compact,
  onChange,
  children,
}: {
  /** The heatmap's name, for screen readers. */
  name: string;
  compact: boolean;
  onChange: (compact: boolean) => void;
  children?: ReactNode;
}) => {
  const switchId = useId();
  return (
    <ChartSettingsPopover label={`${name} heatmap settings`}>
      <div className="text-xs font-extrabold uppercase text-muted-foreground">
        Layout
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Label
          htmlFor={switchId}
          className={!compact ? "text-foreground font-semibold" : undefined}
        >
          Wide
        </Label>
        <Switch
          id={switchId}
          checked={compact}
          onCheckedChange={onChange}
          aria-label={`Toggle compact ${name} heatmap`}
        />
        <Label
          htmlFor={switchId}
          className={compact ? "text-foreground font-semibold" : undefined}
        >
          Compact
        </Label>
      </div>
      {children && (
        <div className="pt-3 border-t border-dotted">{children}</div>
      )}
    </ChartSettingsPopover>
  );
};

/**
 * Every dashboard heatmap's footer: the gradient legend, then its settings
 * button. One component so the heatmaps keep the same spacing and controls.
 */
export const HeatmapLegendRow = ({
  name,
  lessLabel,
  moreLabel,
  levels,
  compact,
  onCompactChange,
  children,
}: {
  /** The heatmap's name, for screen readers. */
  name: string;
  lessLabel?: string;
  moreLabel?: string;
  /** The shades the heatmap uses; every one by default. */
  levels?: readonly FreqCategory[];
  compact: boolean;
  onCompactChange: (compact: boolean) => void;
  /** Extra settings under the layout switch. */
  children?: ReactNode;
}) => (
  <div className="flex items-center justify-center w-full mt-4">
    <div className="flex items-center gap-1">
      <GradientLegend
        lessLabel={lessLabel}
        moreLabel={moreLabel}
        levels={levels}
      />{" "}
      ·
      <HeatmapSettingsPopover
        name={name}
        compact={compact}
        onChange={onCompactChange}
      >
        {children}
      </HeatmapSettingsPopover>
    </div>
  </div>
);
