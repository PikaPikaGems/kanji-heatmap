import type { CSSProperties } from "react";
import { Progress } from "@/components/ui/progress";
import { percent } from "@/lib/utils";
import { deckUnitLabel } from "./deck-unit";
import type { DeckUnit } from "./types";
import { useCountUp } from "./use-count-up";

/** How far a run is: cards seen so far, and before the round that just ended. */
export type DeckProgressValue = {
  seen: number;
  seenBefore: number;
  total: number;
  /** What the cards are counted as; "kanji" when omitted. */
  unit?: DeckUnit;
};

/**
 * A thin bar and "78% · 47 of 60 kanji" under an end screen's heading,
 * counting up from where the last round left it.
 */
export const DeckProgress = ({
  seen,
  seenBefore,
  total,
  unit = "kanji",
}: DeckProgressValue) => {
  const target = percent(seen, total);
  const from = percent(seenBefore, total);
  const shown = useCountUp(target, from);
  return (
    <div className="flex flex-col w-full gap-1.5 mx-auto mt-4 max-w-56">
      {/* The bar gets the final value and CSS fills it: moving it with the
          rounded count-up makes it stutter. */}
      <Progress
        value={target}
        aria-label="Progress"
        className="h-2"
        primitiveCn="bg-primary animate-deck-progress-fill"
        primitiveStyle={
          { "--deck-progress-from": `${from - 100}%` } as CSSProperties
        }
      />
      <p className="text-xs font-bold tabular-nums text-muted-foreground">
        {shown}% · {seen} of {total} {deckUnitLabel(unit, total)}
      </p>
    </div>
  );
};
