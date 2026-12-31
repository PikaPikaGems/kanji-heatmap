import type { ReactNode } from "react";
import {
  LEVEL_START_DAYS,
  MASTERY_LEVEL_LABELS,
} from "@/lib/engine/mastery-metrics";
import { RatingsLegend } from "./RatingCounts";

/*
 * What the ⓘ of each mastery panel section opens. Only what the panel doesn't
 * already say, in a few words: the table's definitions are the long version.
 */

/** Short rows: a name or a symbol, then what it means. */
const GuideRows = ({ rows }: { rows: [name: ReactNode, text: string][] }) => (
  <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5">
    {rows.map(([name, text]) => (
      <div key={text} className="contents">
        <dt>{name}</dt>
        <dd className="text-muted-foreground">{text}</dd>
      </div>
    ))}
  </dl>
);

/** Another part of a guide, under a thin line. */
const GuidePart = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div className="pt-3 mt-3 border-t border-foreground/10">
    <p className="mb-1.5 font-bold">{title}</p>
    {children}
  </div>
);

export const MasteryGuide = () => (
  <>
    <p className="mb-2 text-muted-foreground">
      It levels up when its age and the gap to its next review both reach:
    </p>
    <GuideRows
      rows={MASTERY_LEVEL_LABELS.map((label, level) => [
        label,
        level === 0 ? "Your first review" : `${LEVEL_START_DAYS[level]} days`,
      ])}
    />
    <p className="mt-2 text-muted-foreground">
      The days left are an estimate. Forgetting adds more.
    </p>
    <GuidePart title="State">
      <GuideRows
        rows={[
          ["Learning", "First short steps"],
          ["Review", "Spaced-out reviews"],
          ["Relearning", "Short steps again"],
        ]}
      />
    </GuidePart>
  </>
);

/** A mark from the graph, drawn small. */
const GraphSymbol = ({ children }: { children: ReactNode }) => (
  <svg
    aria-hidden
    viewBox="0 0 20 12"
    className="w-5 h-3 translate-y-0.5 text-foreground"
    fill="none"
    stroke="currentColor"
  >
    {children}
  </svg>
);

const GRAPH_ROWS: [ReactNode, string][] = [
  [
    <GraphSymbol key="curve">
      <path
        d="M1 2C6 6 12 9 19 10"
        strokeWidth={2.5}
        className="text-theme-color-with-opacity-100"
      />
    </GraphSymbol>,
    "Your chance of remembering it",
  ],
  [
    <GraphSymbol key="dot">
      <circle
        cx={10}
        cy={6}
        r={4.5}
        strokeWidth={2}
        style={{ fill: "rgb(var(--theme-color-selected))" }}
      />
    </GraphSymbol>,
    "Today",
  ],
  [
    <GraphSymbol key="due">
      <path d="M10 0V12" strokeWidth={1.5} />
    </GraphSymbol>,
    "Next review. Overdue once the dot is past it",
  ],
  [
    <GraphSymbol key="target">
      <path
        d="M0 6H20"
        strokeDasharray="3 2.5"
        className="text-muted-foreground"
      />
    </GraphSymbol>,
    "90% chance",
  ],
];

export const MemoryGuide = () => (
  <>
    <GuideRows rows={GRAPH_ROWS} />
    <GuidePart title="Stability">
      <p className="text-muted-foreground">
        How long until your chance drops to 90%. It grows as you remember.
      </p>
    </GuidePart>
  </>
);

export const TrackRecordGuide = () => (
  <>
    <GuideRows
      rows={[
        ["Accuracy", "Correct out of all reviews"],
        ["Correct", "Hard, Good or Easy"],
        ["Lapses", "Forgotten after learning it"],
      ]}
    />
    <GuidePart title="Answers">
      <RatingsLegend />
    </GuidePart>
  </>
);
