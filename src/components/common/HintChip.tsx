import type { ReactNode } from "react";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

const TONE_CN = {
  info: "font-semibold border-cyan-600 text-cyan-600 dark:border-neon-accent dark:text-neon-accent",
  /** The bold yellow warning style. */
  warning: cn("border-amber-500", cnWarningText),
  /** The green of a bookmarked tile's border. */
  success: "font-semibold border-green-500 text-green-700 dark:text-green-500",
  /** Something was taken away or turned off. */
  muted: "font-semibold border-muted-foreground text-muted-foreground",
};

/**
 * The app's small flash message ("Switched to Readings", "You're offline",
 * "Copied to clipboard"): a bordered chip that slides in, holds, slides out
 * and calls `onDone`. Absolutely placed: pass its position in `className`
 * and remount it with a new `key` to replay it.
 */
export const HintChip = ({
  children,
  tone = "info",
  className,
  onDone,
}: {
  children: ReactNode;
  tone?: keyof typeof TONE_CN;
  className?: string;
  onDone: () => void;
}) => (
  <span
    className={cn(
      "pointer-events-none absolute z-20 whitespace-nowrap px-2 py-0.5 text-xs border rounded-md shadow-sm bg-background animate-search-type-hint",
      TONE_CN[tone],
      className
    )}
    role="status"
    aria-live="polite"
    onAnimationEnd={onDone}
  >
    {children}
  </span>
);
