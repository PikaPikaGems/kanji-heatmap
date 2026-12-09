import { Progress } from "@/components/ui/progress";
import { percent } from "@/lib/utils";
import { useCountUp } from "./use-count-up";

/** How far a run is: kanji seen so far, and before the round that just ended. */
export type DeckProgressValue = {
  seen: number;
  seenBefore: number;
  total: number;
};

/**
 * A thin bar and "78% · 47 of 60 kanji" under an end screen's heading,
 * counting up from where the last round left it.
 */
export const DeckProgress = ({
  seen,
  seenBefore,
  total,
}: DeckProgressValue) => {
  const shown = useCountUp(percent(seen, total), percent(seenBefore, total));
  return (
    <div className="flex flex-col w-full gap-1.5 mx-auto mt-4 max-w-56">
      <Progress value={shown} aria-label="Progress" className="h-2" />
      <p className="text-xs font-bold tabular-nums text-muted-foreground">
        {shown}% · {seen} of {total} kanji
      </p>
    </div>
  );
};
