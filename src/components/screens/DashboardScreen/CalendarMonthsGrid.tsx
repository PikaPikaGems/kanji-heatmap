import { Fragment, type ReactNode } from "react";
import {
  buildMonthHalfColumns,
  type DateRange,
  monthLabelsForWeeks,
  VERTICAL_MONTH_HALF_ROWS,
} from "@/lib/activity";
import { BlankDayCell, CALENDAR_CELL_PX } from "./CalendarWeeksGrid";
import { HeatmapGrid } from "./HeatmapGrid";

/**
 * Compact calendar: 2 columns per month, 16 rows (days 1–16 / 17–32).
 * No left gutter — HeatmapGrid shares one label per row across all columns,
 * but those two halves are different days of the month.
 */
export const CalendarMonthsGrid = ({
  range,
  renderDay,
}: {
  range: DateRange;
  /** The square of one day (YYYY-MM-DD). */
  renderDay: (dateKey: string) => ReactNode;
}) => {
  const columns = buildMonthHalfColumns(range);
  const labelByCol = new Map(
    monthLabelsForWeeks(columns, "japanese-numbers").map((m) => [
      m.weekIndex,
      m.label,
    ])
  );

  return (
    <HeatmapGrid
      cellPx={CALENDAR_CELL_PX}
      rowCount={VERTICAL_MONTH_HALF_ROWS}
      topLabels={columns.map((_, colIndex) => labelByCol.get(colIndex) ?? "")}
    >
      {columns.map((col, colIndex) =>
        col.map((dateKey, dayIndex) => (
          <Fragment key={`${colIndex}-${dayIndex}`}>
            {dateKey == null ? <BlankDayCell /> : renderDay(dateKey)}
          </Fragment>
        ))
      )}
    </HeatmapGrid>
  );
};
