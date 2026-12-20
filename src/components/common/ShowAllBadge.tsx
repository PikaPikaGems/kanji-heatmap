import { ReactNode } from "react";
import { badgeVariants } from "@/components/ui/badge-utils";
import { cn } from "@/lib/utils";

/**
 * A badge-shaped button at the end of a cut-short list of badges that shows
 * the rest. `className` sizes it like the badges beside it.
 */
export const ShowAllBadge = ({
  label,
  onClick,
  className,
  children = "· · ·",
}: {
  /** Screen-reader name, e.g. "Show all readings". */
  label: string;
  onClick: () => void;
  className?: string;
  children?: ReactNode;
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
    {children}
  </button>
);
