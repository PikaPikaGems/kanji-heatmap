import { badgeVariants } from "@/components/ui/badge-utils";
import { cn } from "@/lib/utils";

/**
 * A badge-shaped "+3" button at the end of a cut-short list of badges that shows
 * the rest. `className` sizes it like the badges beside it.
 */
export const ShowAllBadge = ({
  label,
  onClick,
  className,
  hiddenCount,
}: {
  /** Screen-reader name, e.g. "Show all readings". */
  label: string;
  onClick: () => void;
  className?: string;
  /** How many badges are hidden, shown as "+3". */
  hiddenCount: number;
}) => (
  <button
    type="button"
    className={cn(
      badgeVariants({ variant: "outline" }),
      "cursor-pointer whitespace-nowrap hover:bg-neon-accent hover:text-black",
      className
    )}
    aria-label={label}
    onClick={onClick}
  >
    +{hiddenCount}
  </button>
);
