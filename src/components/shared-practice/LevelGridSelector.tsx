import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { FreqCategory, freqCategoryCn } from "@/lib/freq/freq-category";
import { cnSectionHeading } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/**
 * One numbered square in either grid. Every challenge picker (Speed Katakana,
 * Fill in the Kanji) draws its squares here, so their shape lives in one place.
 * The parts graph's option buttons reuse it, sized by `className`.
 */
export const GridButton = ({
  fillCn,
  selected,
  onClick,
  disabled,
  className,
  children,
}: {
  fillCn: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-pressed={selected}
    className={cn(
      "aspect-square text-xs font-semibold tabular-nums transition border rounded-lg border-foreground/15 hover:brightness-110",
      fillCn,
      selected &&
        "font-extrabold ring-2 ring-foreground ring-offset-2 ring-offset-background",
      className
    )}
  >
    {children}
  </button>
);

/**
 * Level grid + item grid for picking one item inside numbered levels (speed
 * katakana challenge sets, fill-the-kanji batches). Level squares are shaded by
 * how much of the level is done; item squares by whether that item is done.
 * Re-selecting the current level keeps the position; another level jumps to
 * its first item.
 */
export const LevelGridSelector = ({
  levelCount,
  itemsPerLevel,
  levelSize = () => itemsPerLevel,
  isDone,
  level: currentLevel,
  position: currentPos,
  onSelect,
  levelHeading,
  itemHeading,
  footnote,
  progressKnown = true,
}: {
  levelCount: number;
  /** Columns in the item grid (and the size of a full level). */
  itemsPerLevel: number;
  /** Items in a given level, when the last level can be shorter. */
  levelSize?: (level: number) => number;
  isDone: (level: number, position: number) => boolean;
  level: number;
  position: number;
  onSelect: (level: number, position: number) => void;
  levelHeading: string;
  itemHeading: string;
  footnote?: string;
  /**
   * False while a logged-in account's progress hasn't loaded (or downloaded):
   * hides "% done" rather than claiming 0%.
   */
  progressKnown?: boolean;
}) => {
  const doneInLevel = (level: number) => {
    let done = 0;
    for (let pos = 1; pos <= levelSize(level); pos++) {
      if (isDone(level, pos)) done++;
    }
    return done;
  };

  const currentLevelSize = levelSize(currentLevel);

  const selectLevel = (level: number) => {
    // Keep the position when re-selecting the current level; jump to the
    // first item when moving to a different one.
    const pos = currentLevel === level ? currentPos : 1;
    onSelect(level, pos);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label className={cnSectionHeading}>{levelHeading}</Label>
        {progressKnown && (
          <span className="text-xs font-bold tabular-nums animate-fade-in-fast">
            {Math.round((doneInLevel(currentLevel) / currentLevelSize) * 100)}%
            done
          </span>
        )}
      </div>

      <div className="grid grid-cols-10 gap-1.5">
        {Array.from({ length: levelCount }, (_, i) => i + 1).map((level) => {
          const category = Math.round(
            (doneInLevel(level) / levelSize(level)) * 4
          ) as FreqCategory;
          const bgCn = freqCategoryCn[category];
          const textCn = category > 3 ? "text-white" : "text-foreground";
          return (
            <GridButton
              key={level}
              fillCn={`${bgCn} ${textCn}`}
              selected={currentLevel === level}
              onClick={() => selectLevel(level)}
            >
              {level}
            </GridButton>
          );
        })}
      </div>
      <Label className={cn("pt-3 text-left", cnSectionHeading)}>
        {itemHeading}
      </Label>

      <div className="grid grid-cols-10 gap-1.5">
        {Array.from({ length: currentLevelSize }, (_, i) => i + 1).map(
          (pos) => {
            const completed = isDone(currentLevel, pos);
            const bgCn = completed ? freqCategoryCn[4] : freqCategoryCn[0];
            const textCn = completed ? "text-white" : "text-foreground";
            return (
              <GridButton
                key={pos}
                fillCn={`${bgCn} ${textCn}`}
                selected={currentPos === pos}
                onClick={() => onSelect(currentLevel, pos)}
              >
                {pos}
              </GridButton>
            );
          }
        )}
      </div>

      {footnote && (
        <p className="text-xs text-left text-muted-foreground">{footnote}</p>
      )}
    </div>
  );
};
