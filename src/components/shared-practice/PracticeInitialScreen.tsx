import { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { PracticeButton } from "@/components/ui/practice-button";
import { SaveProgressHint } from "@/components/dependent/account/SaveProgressHint";
import { JLPTOptions } from "@/lib/jlpt";
import { JouyouGradeOptions } from "@/lib/jouyou-grade";
import { BookmarkedOnlyToggle } from "./BookmarkedOnlyToggle";
import { FilterPills } from "./FilterPills";
import { LeavePractice } from "./EndSessionButton";
import { PracticeBottomBar } from "./PracticeBottomBar";
import { SessionOptions } from "./SessionOptions";
import { cnSectionHeading } from "@/lib/generic-cn";
import { ToggleRow } from "./ToggleRow";
import { deckUnitLabel } from "./deck-unit";
import { DeckFilterSettings, DeckUnit } from "./types";

const JLPT_PILLS = JLPTOptions.map(({ value, label, cn, cnBorder }) => ({
  value,
  label,
  shortLabel: value === "none" ? "~" : label,
  dotCn: cn,
  borderCn: cnBorder,
}));

const JOUYOU_PILLS = JouyouGradeOptions.map(
  ({ value, label, cn, cnBorder }) => ({
    value,
    label,
    shortLabel: value === "none" ? "~" : value,
    dotCn: cn,
    borderCn: cnBorder,
  })
);

/**
 * Shared scaffold for the practice-mode start screens: heading, the
 * "Kanji to include" filters, the session options (closed by default, the
 * mode-specific ones first), and the sticky start footer.
 */
export const PracticeInitialScreen = ({
  heading,
  description,
  filters,
  onFilterChange,
  filterNote,
  sessionOptions,
  sessionTip,
  sessionSummary,
  showRandomizeFont = true,
  deckSize,
  deckUnit = "kanji",
  loading,
  canStart,
  onStart,
  resume,
}: {
  heading: string;
  description: string;
  filters: DeckFilterSettings;
  onFilterChange: (
    key: keyof DeckFilterSettings,
    value: DeckFilterSettings[keyof DeckFilterSettings]
  ) => void;
  /** A small note under the JLPT and grade filters. */
  filterNote?: string;
  /** Mode-specific controls, first in the session options. */
  sessionOptions?: ReactNode;
  /** A small note, last in the session options. */
  sessionTip?: ReactNode;
  /** The closed session options' one-line summary (see `sessionSummary`). */
  sessionSummary: string;
  /** Reading practice keeps this; writing practice hides it. */
  showRandomizeFont?: boolean;
  deckSize: number;
  /** What `deckSize` counts. */
  deckUnit?: DeckUnit;
  loading: boolean;
  canStart: boolean;
  onStart: () => void;
  /** A saved unfinished run to pick up again, if there is one. */
  resume: { left: number; onContinue: () => void } | null;
}) => (
  <div className="relative flex flex-col h-full">
    <LeavePractice />
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="flex flex-col max-w-md gap-8 px-4 py-6 mx-auto">
        <div className="text-left">
          <h1 className="pt-4 text-2xl font-bold text-center">{heading}</h1>
          <p className="mt-1 text-sm text-center text-muted-foreground">
            {description}
          </p>
        </div>

        <section className="flex flex-col text-left">
          <h2 className={cnSectionHeading}>Kanji to include</h2>
          <div className="pt-2 pb-6">
            <div className="flex flex-col gap-3">
              <FilterPills
                label="JLPT"
                options={JLPT_PILLS}
                selected={filters.jlpt ?? []}
                onChange={(v) => onFilterChange("jlpt", v)}
              />
              <FilterPills
                label="Jouyou grade"
                options={JOUYOU_PILLS}
                selected={filters.jouyouGrade ?? []}
                onChange={(v) => onFilterChange("jouyouGrade", v)}
              />
              {filterNote && (
                <p className="text-xs text-muted-foreground">{filterNote}</p>
              )}
            </div>
          </div>
          <BookmarkedOnlyToggle
            checked={filters.bookmarkedOnly}
            onChange={(v) => onFilterChange("bookmarkedOnly", v)}
          />
        </section>

        <SessionOptions summary={sessionSummary}>
          {sessionOptions}
          <ToggleRow
            id="randomize-order"
            label="Randomize order"
            checked={filters.randomizeOrder}
            onChange={(v) => onFilterChange("randomizeOrder", v)}
          />
          {showRandomizeFont && (
            <ToggleRow
              id="randomize-font"
              label="Randomize font"
              checked={filters.randomizeFont}
              onChange={(v) => onFilterChange("randomizeFont", v)}
            />
          )}
          {sessionTip}
        </SessionOptions>
      </div>
    </div>

    <PracticeBottomBar>
      <p className="text-sm text-left text-muted-foreground">
        {loading ? (
          "Loading…"
        ) : (
          <>
            <span className="font-bold text-foreground">{deckSize}</span>{" "}
            {deckUnit === "words" && deckSize === 1
              ? "word matches"
              : `${deckUnit} match`}{" "}
            your filters
          </>
        )}
      </p>
      {resume ? (
        <>
          <PracticeButton size="lg" onClick={resume.onContinue}>
            Continue · {resume.left} {deckUnitLabel(deckUnit, resume.left)} left
          </PracticeButton>
          <PracticeButton
            size="md"
            variant="ghost"
            disabled={!canStart}
            onClick={onStart}
          >
            <RotateCcw aria-hidden className="size-4" strokeWidth={2.5} />
            Start over
          </PracticeButton>
        </>
      ) : (
        <PracticeButton size="lg" disabled={!canStart} onClick={onStart}>
          Start
        </PracticeButton>
      )}
      <SaveProgressHint />
    </PracticeBottomBar>
  </div>
);
