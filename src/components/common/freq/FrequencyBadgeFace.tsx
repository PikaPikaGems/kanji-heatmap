import { ReactNode } from "react";
import {
  FreqCategory,
  freqCategoryCn,
  getFreqCategory,
} from "@/lib/freq/freq-category";
import type { FreqBadgeStyle } from "@/hooks/use-freq-badge-style";
import { cn } from "@/lib/utils";

// Tinted: the outline and divider take the heat color, a step stronger than
// the logo's fill so pale ranks still show it. The rarest rank has no color.
const tintedBorderCn: Record<FreqCategory, string> = {
  0: "border-foreground/40",
  1: "border-theme-color-with-opacity-50",
  2: "border-theme-color-with-opacity-75",
  3: "border-theme-color-with-opacity-100",
  4: "border-theme-color-with-opacity-100",
};

// Underline: only the bottom border takes the heat color (same opacities as
// freqCategoryCn). Written out because generated class names aren't built.
const underlineCn: Record<FreqCategory, string> = {
  0: "",
  1: "border-b-[rgba(var(--theme-color-selected),0.25)]",
  2: "border-b-[rgba(var(--theme-color-selected),0.5)]",
  3: "border-b-[rgba(var(--theme-color-selected),0.7)]",
  4: "border-b-[rgba(var(--theme-color-selected),1)]",
};

// Hovering or focusing the wrapping button (a `group`) rings the badge.
const ringCn =
  "group-hover:ring-2 group-hover:ring-neon-accent group-focus:ring-2 group-focus:ring-ring group-focus:ring-offset-2";

/**
 * How one frequency badge looks: a small logo and the rank, the heat color
 * shown as the user picked (User Preferences → Frequency Badges). Not
 * interactive: FrequencyBadge wraps it in its popover button, and the
 * preferences picker shows it as a sample.
 */
export const FrequencyBadgeFace = ({
  variant,
  icon,
  rank,
}: {
  variant: FreqBadgeStyle;
  icon: ReactNode;
  rank: number;
}) => {
  const category = getFreqCategory(rank);
  // The rarest ranks have no heat color, so a dashed outline marks them.
  const isRarest = category === 0;

  if (variant === "underline" || variant === "flat") {
    return (
      <span
        className={cn(
          "flex items-center gap-[5px] h-6 pl-[7px] pr-2 text-nowrap text-foreground [&_svg]:size-2.5",
          // Flat: only the bottom bar, square corners.
          variant === "underline"
            ? "rounded-md border border-b-[3px]"
            : "border-b-[3px]",
          ringCn,
          isRarest
            ? "border-dashed border-foreground/35 [&_svg]:opacity-50"
            : cn(
                "border-foreground/15 [&_svg]:opacity-65",
                underlineCn[category]
              )
        )}
      >
        {icon}
        <span
          className={cn(
            "font-bold tabular-nums !text-xs",
            isRarest && "opacity-75"
          )}
        >
          {rank}
        </span>
      </span>
    );
  }

  const borderCn = isRarest
    ? "border-dashed border-foreground/40"
    : variant === "tinted"
      ? tintedBorderCn[category]
      : "border-foreground/15";

  return (
    <span
      className={cn(
        "flex items-stretch h-6 overflow-hidden rounded-full border text-nowrap ",
        ringCn,
        borderCn
      )}
    >
      <span
        className={cn(
          // A small, dimmed logo: the rank is what the badge is for.
          "flex items-center pl-2 pr-1.5 border-r [&_svg]:size-2.5 [&_svg]:opacity-75",
          borderCn,
          freqCategoryCn[category],
          category >= 3 ? "text-white" : "text-foreground"
        )}
      >
        {icon}
      </span>
      <span className="flex items-center pl-[7px] pr-[9px] font-bold tabular-nums !text-xs text-foreground">
        {rank}
      </span>
    </span>
  );
};
