import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";

/** Mastery games, over Continue: when the card just answered is due again. */
export const NextReviewNote = ({
  interval,
  className,
}: {
  /** In words, "10 months". */
  interval: string;
  className?: string;
}) => (
  <p
    className={cn(
      "flex items-center justify-center gap-1.5 text-xs text-muted-foreground",
      className
    )}
  >
    <CalendarClock className="size-3.5 shrink-0" aria-hidden />
    <span>
      Next review: <span className="font-bold text-foreground">{interval}</span>
    </span>
  </p>
);
