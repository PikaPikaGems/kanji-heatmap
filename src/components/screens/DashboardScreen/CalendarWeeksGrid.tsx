import { Fragment, type ReactNode } from "react";
import {
  buildCalendarWeeks,
  type DateRange,
  monthLabelsForWeeks,
} from "@/lib/activity";
import { HeatmapGrid } from "./HeatmapGrid";

/** Sun→Sat; only Mon / Wed / Fri labeled (Cursor/GitHub-style). */
const DAY_LABELS = ["", "月", "", "水", "", "金", ""] as const;

export const CALENDAR_CELL_PX = 12;

const CELL_SIZE = { width: CALENDAR_CELL_PX, height: CALENDAR_CELL_PX };

/** A slot of the grid with no day in it. */
export const BlankDayCell = () => <div aria-hidden style={CELL_SIZE} />;

/** A day whose count is still loading: a pulsing placeholder square. */
export const LoadingDayCell = () => (
  <div
    aria-hidden
    className="rounded-[2px] bg-muted animate-pulse"
    style={CELL_SIZE}
  />
);

/**
 * Fixed-size contribution grid (GitHub/Cursor-style), a column per week.
 * Cells never shrink; narrow viewports get overflow-x scroll.
 */
export const CalendarWeeksGrid = ({
  range,
  renderDay,
}: {
  range: DateRange;
  /** The square of one day (YYYY-MM-DD). */
  renderDay: (dateKey: string) => ReactNode;
}) => {
  const weeks = buildCalendarWeeks(range);
  const labelByWeek = new Map(
    monthLabelsForWeeks(weeks, "japanese-numbers").map((m) => [
      m.weekIndex,
      m.label,
    ])
  );

  return (
    <HeatmapGrid
      cellPx={CALENDAR_CELL_PX}
      rowCount={7}
      topLabels={weeks.map((_, weekIndex) => labelByWeek.get(weekIndex) ?? "")}
      leftLabels={[...DAY_LABELS]}
    >
      {weeks.map((week, weekIndex) =>
        week.map((dateKey, dayIndex) => (
          <Fragment key={`${weekIndex}-${dayIndex}`}>
            {dateKey == null ? <BlankDayCell /> : renderDay(dateKey)}
          </Fragment>
        ))
      )}
    </HeatmapGrid>
  );
};
