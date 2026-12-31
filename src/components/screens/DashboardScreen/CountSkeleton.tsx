import { cn } from "@/lib/utils";

/**
 * A gray pill where a count will be. For inside a LoadingInPlace, which
 * pulses it with the rest of the panel.
 */
export const CountSkeleton = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      // Up 1px: `align-middle` sits a little below the bars' middle.
      "relative -top-px inline-block w-10 h-2 rounded-full align-middle bg-foreground/15",
      className
    )}
  />
);
