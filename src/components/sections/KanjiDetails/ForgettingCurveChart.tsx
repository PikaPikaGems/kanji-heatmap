import { Fragment, type PointerEvent, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { formatInterval } from "@/lib/engine/format-interval";
import type { ForgettingCurve } from "./forgetting-curve";

const POINTS = 60;
/** The dashed lines, each with its label in the gutter. */
const GUIDE_RECALLS = [0.9, 0.75, 0.5];
const formatShare = (share: number) => `${Math.round(share * 100)}%`;

/**
 * Empty room left of the last review (the curve's start), which holds the
 * "90%", "75%" and "50%" labels. Right after a review today is at the curve's start, and this
 * keeps its dot and the word "Today" off the panel's edge.
 */
const GUTTER = "1.75rem";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long after the review: "day 12", or "5m" / "3h" within the first day. */
const formatSinceReview = (days: number) =>
  days < 1 ? formatInterval(days * DAY_MS) : `day ${Math.round(days)}`;

/** Marks closer than this (% of the width) can't both fit on one line. */
const WRAP_WITHIN = 30;
/** Closer than this, they touch even with "Next review" wrapped. */
const SPLIT_WITHIN = 22;

type MarkSide = "before" | "after";

/** A label under the chart; it may use the gutter, but not go past it. */
const DayMark = ({
  children,
  left,
  halfWidth,
  side,
}: {
  children: ReactNode;
  left: number;
  /** About half the label's width: the room its middle needs on each side. */
  halfWidth: string;
  /** Puts it beside `left` instead of centered on it. */
  side?: MarkSide;
}) => (
  <span
    className={cn(
      "absolute text-center whitespace-nowrap leading-[0.8125rem]",
      !side && "-translate-x-1/2",
      side === "before" && "-translate-x-full pr-1",
      side === "after" && "pl-1"
    )}
    style={{
      left: side
        ? `${left}%`
        : `clamp(${halfWidth} - ${GUTTER}, ${left}%, 100% - ${halfWidth})`,
    }}
  >
    {children}
  </span>
);

/**
 * "Today" and "Next review", each under its mark. "Next review" wraps when
 * they are close, and when they are closer still they sit side by side.
 */
const DayMarks = ({ todayX, dueX }: { todayX: number; dueX: number }) => {
  const distance = Math.abs(todayX - dueX);
  const wraps = distance < WRAP_WITHIN;
  const splits = distance < SPLIT_WITHIN;
  const middle = (todayX + dueX) / 2;
  const isOverdue = todayX >= dueX;
  const todaySide = isOverdue ? "after" : "before";
  const dueSide = isOverdue ? "before" : "after";

  return (
    <div
      className={cn("relative mt-1.5", wraps ? "h-7" : "h-3.5")}
      style={{ marginLeft: GUTTER }}
    >
      <DayMark
        left={splits ? middle : todayX}
        halfWidth="1rem"
        side={splits ? todaySide : undefined}
      >
        Today
      </DayMark>
      <DayMark
        left={splits ? middle : dueX}
        halfWidth={wraps ? "1rem" : "1.875rem"}
        side={splits ? dueSide : undefined}
      >
        Next {wraps && <br />}
        review
      </DayMark>
    </div>
  );
};

/** Recall from the last review on, with today and the next review marked. */
export const ForgettingCurveChart = ({ curve }: { curve: ForgettingCurve }) => {
  /** The day under the pointer. */
  const [pointedDay, setPointedDay] = useState<number | null>(null);
  const { endDays, elapsedDays, dueDays, recallAt } = curve;

  // The bottom is 40%, so the 50% line stays clear of it, or lower in steps of
  // 10 when recall falls below it.
  const floor = Math.max(
    0,
    Math.min(0.4, Math.floor(recallAt(endDays) * 10) / 10)
  );
  const toX = (days: number) => (days / endDays) * 100;
  const toY = (recall: number) => ((1 - recall) / (1 - floor)) * 100;
  const line = Array.from({ length: POINTS + 1 }, (_, i) => {
    // Closer together near the review, where recall can drop very fast: even
    // steps would draw a straight line past today's dot.
    const days = endDays * Math.pow(i / POINTS, 3);
    return `${toX(days)},${toY(recallAt(days))}`;
  }).join(" ");
  const todayX = toX(elapsedDays);
  const dueX = toX(dueDays);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (e.clientX - left) / width));
    setPointedDay(share * endDays);
  };

  return (
    <div
      role="img"
      aria-label={`Estimated recall since your last review: ${formatShare(recallAt(elapsedDays))} today, ${formatShare(recallAt(dueDays))} at the next review`}
      className="mt-3 mb-3 text-[11px] leading-none text-muted-foreground tabular-nums"
    >
      <div
        className="relative h-24 border-b border-foreground/20"
        style={{ marginLeft: GUTTER }}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setPointedDay(null)}
      >
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full text-theme-color-with-opacity-100"
        >
          <polygon
            points={`0,100 ${line} 100,100`}
            fill="currentColor"
            className="opacity-15 dark:opacity-25"
          />
          <polyline
            points={line}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {GUIDE_RECALLS.map((recall) => (
          <Fragment key={recall}>
            <span
              className="absolute inset-x-0 border-t border-dashed border-muted-foreground/70"
              style={{ top: `${toY(recall)}%` }}
            />
            <span
              className="absolute pr-1.5 text-[10px] right-full -translate-y-1/2"
              style={{ top: `${toY(recall)}%` }}
            >
              {formatShare(recall)}
            </span>
          </Fragment>
        ))}
        <span
          className="absolute bottom-0 w-px bg-foreground"
          style={{ left: `${dueX}%`, top: `${toY(recallAt(dueDays))}%` }}
        />
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 border-2 rounded-full size-3 border-foreground background-theme-color-with-opacity-100"
          style={{
            left: `${todayX}%`,
            top: `${toY(recallAt(elapsedDays))}%`,
          }}
        />
        {pointedDay != null && (
          <span
            className={cn(
              "absolute inset-y-0 flex items-end pb-1.5 font-bold whitespace-nowrap pointer-events-none border-foreground/50 text-foreground",
              pointedDay > endDays / 2
                ? "pr-1.5 border-r -translate-x-full"
                : "pl-1.5 border-l"
            )}
            style={{ left: `${toX(pointedDay)}%` }}
          >
            {formatShare(recallAt(pointedDay))} ·{" "}
            {formatSinceReview(pointedDay)}
          </span>
        )}
      </div>
      <DayMarks todayX={todayX} dueX={dueX} />
    </div>
  );
};

/** The same space before the first review, with a dashed line. */
export const EmptyForgettingCurve = () => (
  <div className="relative h-24 mt-3 mb-4 border-b border-l border-foreground/20">
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="w-full h-full text-muted-foreground/60"
    >
      <path
        d="M1 5C30 45 60 68 99 82"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeDasharray="4 5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <span className="absolute top-1 right-0 text-xs text-right max-w-32 text-muted-foreground">
      Starts after your first review
    </span>
  </div>
);
