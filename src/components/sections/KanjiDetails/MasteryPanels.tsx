import { lazy, Suspense, type ReactNode } from "react";
import type {
  CardProgress,
  CardType,
  ReviewPileItemView,
} from "engine-contract";
import { ErrorBoundary } from "@/components/error";
import { ShownCheckboxes } from "@/components/common/ShownCheckboxes";
import { RatingsBar } from "@/components/screens/DashboardScreen/ReviewRatings";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  ALL_CARD_TYPES,
  CARD_TYPE_LABELS,
  cardProgress,
} from "@/lib/engine/card-types";
import {
  isCardStarted,
  MASTERED_LEVEL,
  MASTERY_LEVEL_LABELS,
  masteryProgress,
} from "@/lib/engine/mastery-metrics";
import { cnEmptyBar } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import {
  EmptyForgettingCurve,
  ForgettingCurveChart,
} from "./ForgettingCurveChart";
import { getForgettingCurve } from "./forgetting-curve";
import {
  AGE_FIELD,
  DIFFICULTY_DEFINITION,
  PROGRESS_FIELDS,
} from "./progress-fields";
import { CardTypeIcon, FieldLabel } from "./ProgressFieldParts";
import type { ProgressTableWords } from "./ProgressTable";
import { RatingsLegend } from "./RatingCounts";

const LevelEstimate = lazy(() => import("./LevelEstimate"));

const PANEL_FIELDS = { ...PROGRESS_FIELDS, age: AGE_FIELD };
type FieldId = keyof typeof PANEL_FIELDS;

/** What each term in a section means, one under the other. */
const Glossary = ({
  terms,
}: {
  terms: [term: string, meaning: ReactNode][];
}) => (
  <dl className="space-y-1.5">
    {terms.map(([term, meaning]) => (
      <div key={term}>
        <dt className="inline font-bold">{term}:</dt>{" "}
        <dd className="inline">{meaning}</dd>
      </div>
    ))}
  </dl>
);

const fieldTerm = (field: FieldId): [string, ReactNode] => [
  PANEL_FIELDS[field].label,
  PANEL_FIELDS[field].definition,
];

/** The second part of a guide, under a thin line. */
const GuidePart = ({ children }: { children: ReactNode }) => (
  <div className="pt-3 mt-3 border-t border-foreground/10">{children}</div>
);

const MASTERY_GUIDE = (
  <>
    {PANEL_FIELDS.mastery.definition}
    <GuidePart>
      <Glossary
        terms={[
          [
            "Time to level up",
            "An estimate if you remember it at every review. Forgetting it pushes it back.",
          ],
          fieldTerm("age"),
          fieldTerm("state"),
        ]}
      />
    </GuidePart>
  </>
);

const MEMORY_GUIDE = (
  <>
    <p className="mt-2 mb-1 font-bold">How to read this graph</p>
    <Glossary
      terms={[
        [
          "Curve",
          "Your estimated chance of remembering it, dropping as days pass since your last review.",
        ],
        ["Dot", "Where you are today."],
        [
          "Vertical line",
          "Your next review. If the dot is past it, the review is overdue.",
        ],
        ["Dashed line", "A 90% chance of remembering it."],
      ]}
    />
    <GuidePart>
      <Glossary
        terms={[
          fieldTerm("recall"),
          fieldTerm("next"),
          fieldTerm("lastReviewed"),
          fieldTerm("stability"),
        ]}
      />
    </GuidePart>
  </>
);

const TRACK_RECORD_GUIDE = (
  <>
    <Glossary
      terms={[
        fieldTerm("accuracy"),
        fieldTerm("correct"),
        fieldTerm("reviews"),
        fieldTerm("lapses"),
        fieldTerm("firstStudied"),
      ]}
    />
    <GuidePart>
      <p className="mb-1 font-bold">{PANEL_FIELDS.answers.label}</p>
      {PANEL_FIELDS.answers.definition}
    </GuidePart>
  </>
);

/** `card` is null when there is none yet, as in the table. */
type CardAtTime = { card: CardProgress | null; now: number };

const hasReviews = (card: CardProgress | null): card is CardProgress =>
  card != null && isCardStarted(card);

/** A detail: the field's name, then its value at the right edge. */
const DetailRow = ({ field, card, now }: CardAtTime & { field: FieldId }) => {
  const { label, cell } = PANEL_FIELDS[field];
  return (
    <div className="flex flex-wrap items-center justify-between py-0.5 text-xs gap-x-2">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={cn(
          "ml-auto tabular-nums",
          !hasReviews(card) && "text-muted-foreground"
        )}
      >
        {cell(card, now).text}
      </span>
    </div>
  );
};

/**
 * One kind of data in a panel: its title, whose ⓘ explains everything in the
 * section, and at the right edge the section's one big value.
 */
const PanelSection = ({
  title,
  guide,
  field,
  named,
  card,
  now,
  children,
}: CardAtTime & {
  title: string;
  /** What the title's ⓘ opens. */
  guide: ReactNode;
  /** The field of the big value. */
  field: FieldId;
  /** Names the value, for a title that doesn't say what it is. */
  named?: boolean;
  children: ReactNode;
}) => {
  const { label, cell } = PANEL_FIELDS[field];
  return (
    <section className="px-3.5 py-4 border-t first-of-type:border-t-0 border-foreground/10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-1">
        <h5 className="text-[13px] font-bold whitespace-nowrap">
          {title}
          <span className="ml-0.5 font-normal">
            <FieldLabel label="" title={title} definition={guide} />
          </span>
        </h5>
        <div className="flex items-baseline gap-1.5 ml-auto whitespace-nowrap">
          {named && (
            <span className="text-xs text-muted-foreground">{label}</span>
          )}
          <span
            className={cn(
              "text-base leading-snug tabular-nums",
              hasReviews(card) ? "font-bold" : "text-muted-foreground"
            )}
          >
            {cell(card, now).text}
          </span>
        </div>
      </div>
      {children}
    </section>
  );
};

/** Fresh to Mastered as four blocks, filled as far as the card has come. */
const LevelBar = ({ level, share }: { level: number; share: number }) => (
  <div className="grid grid-cols-4 gap-0.5 my-2" aria-hidden>
    {MASTERY_LEVEL_LABELS.map((label, i) => {
      const filled = i < level ? 1 : i === level ? Math.max(share, 0.06) : 0;
      return (
        <div
          key={label}
          title={label}
          className={cn("h-1 overflow-hidden rounded-sm", cnEmptyBar)}
        >
          <div
            className="h-full rounded-sm background-theme-color-with-opacity-100"
            style={{ width: `${filled * 100}%` }}
          />
        </div>
      );
    })}
  </div>
);

const LevelProgress = ({ card, now }: CardAtTime) => {
  if (!hasReviews(card)) {
    return (
      <>
        <LevelBar level={-1} share={0} />
        <p className="mb-1.5 text-xs">
          1 review to {MASTERY_LEVEL_LABELS[0]} 🌱
        </p>
      </>
    );
  }
  const { level, share } = masteryProgress(card, now);
  return (
    <>
      <LevelBar level={level} share={share} />
      {/* As tall as its text from the start, so nothing moves once it loads:
          two lines while Mastered isn't the next level yet. */}
      <div
        className={cn(
          "mb-1.5 text-xs text-pretty",
          level + 1 < MASTERED_LEVEL ? "min-h-8" : "min-h-4"
        )}
      >
        <ErrorBoundary fallback={<span />}>
          <Suspense fallback={null}>
            <LevelEstimate card={card} now={now} />
          </Suspense>
        </ErrorBoundary>
      </div>
    </>
  );
};

/** Where the card is between easy (1) and hard (10); plain gray with no data. */
const DifficultyScale = ({ card }: { card: CardProgress | null }) => {
  const started = hasReviews(card);
  return (
    <div aria-hidden>
      <div
        className={cn(
          "relative h-1 mx-1.5 mt-3 mb-2.5 rounded-full",
          started ? "background-theme-color-with-opacity-50" : cnEmptyBar
        )}
      >
        {/* The halfway point, under the dot. */}
        <span className="absolute w-0.5 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full left-1/2 top-1/2 bg-muted-foreground" />
        {started && (
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2 border-2 rounded-full top-1/2 size-3.5 border-foreground background-theme-color-with-opacity-100"
            style={{ left: `${((card.difficulty - 1) / 9) * 100}%` }}
          />
        )}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Easy</span>
        <span>Hard</span>
      </div>
    </div>
  );
};

/**
 * One card (Writing, Reading I or Reading II): what it asks about as the
 * heading, and under it each kind of data drawn the way it reads best.
 */
const CardPanel = ({
  cardType,
  word,
  card,
  now,
}: CardAtTime & { cardType: CardType; word: string }) => {
  const at = { card, now };
  const curve = hasReviews(card) ? getForgettingCurve(card) : null;

  return (
    <article className="grid grid-rows-subgrid row-span-5 text-left border-l first:border-l-0 snap-start border-foreground/15">
      <header
        className={cn(
          "flex items-center justify-between gap-2 px-3.5 py-2",
          hasReviews(card)
            ? "text-white background-theme-color-with-opacity-100"
            : "bg-muted"
        )}
      >
        <h4 className="flex items-center gap-2 text-base font-bold whitespace-nowrap">
          <CardTypeIcon cardType={cardType} className="size-4 shrink-0" />
          {CARD_TYPE_LABELS[cardType]}
        </h4>
        <span className="text-2xl truncate kanji-font">{word}</span>
      </header>

      <PanelSection
        title="Mastery"
        guide={MASTERY_GUIDE}
        field="mastery"
        {...at}
      >
        <LevelProgress {...at} />
        <DetailRow field="age" {...at} />
        <DetailRow field="state" {...at} />
      </PanelSection>

      <PanelSection
        title="Memory"
        field="recall"
        named
        guide={MEMORY_GUIDE}
        {...at}
      >
        {curve ? (
          <ForgettingCurveChart curve={curve} />
        ) : (
          <EmptyForgettingCurve />
        )}
        <DetailRow field="next" {...at} />
        <DetailRow field="lastReviewed" {...at} />
        <DetailRow field="stability" {...at} />
      </PanelSection>

      <PanelSection
        title="Difficulty"
        guide={DIFFICULTY_DEFINITION}
        field="difficulty"
        {...at}
      >
        <DifficultyScale card={card} />
      </PanelSection>

      <PanelSection
        title="Track record"
        guide={TRACK_RECORD_GUIDE}
        field="accuracy"
        named
        {...at}
      >
        <div className="my-2" aria-hidden>
          <RatingsBar ratings={card?.ratingsSummary ?? {}} />
        </div>
        <DetailRow field="answers" {...at} />
        <DetailRow field="correct" {...at} />
        <DetailRow field="reviews" {...at} />
        <DetailRow field="lapses" {...at} />
        <DetailRow field="firstStudied" {...at} />
      </PanelSection>
    </article>
  );
};

/** Which cards' panels show; remembered for every kanji. */
const SHOWN_CARDS_KEY = "kanji-mastery-shown-cards";
const ALL_CARDS_SHOWN: Record<CardType, boolean> = {
  writing: true,
  reading: true,
  secondaryReading: true,
};

/**
 * A kanji's cards as panels side by side, with checkboxes to hide some. Same
 * data as `ProgressTable`, and `item` is null in the same cases. Narrow
 * screens scroll sideways from panel to panel.
 */
export const MasteryPanels = ({
  item,
  words,
}: {
  item: ReviewPileItemView | null;
  words: ProgressTableWords;
}) => {
  const [saved, setShown] = useLocalStorage(SHOWN_CARDS_KEY, ALL_CARDS_SHOWN);
  const now = Date.now();

  const cardOf = (cardType: CardType) =>
    item ? cardProgress(item, cardType) : null;
  const isAvailable = (cardType: CardType) =>
    cardType !== "secondaryReading" || words.secondaryReading != null;
  const available = ALL_CARD_TYPES.filter(isAvailable);
  const picked = available.filter((cardType) => saved[cardType]);
  // Only Reading II is picked, but this kanji has none: show what it has.
  const visible = picked.length > 0 ? picked : available;
  const isVisible = (cardType: CardType) => visible.includes(cardType);

  const onShownChange = (checked: CardType[]) => {
    for (const cardType of available) {
      setShown(cardType, checked.includes(cardType));
    }
  };

  return (
    <div className="mt-3">
      <ShownCheckboxes
        options={ALL_CARD_TYPES.map((key) => ({
          key,
          label: CARD_TYPE_LABELS[key],
          unavailable: isAvailable(key) ? undefined : "no 2nd word",
        }))}
        shown={{
          writing: isVisible("writing"),
          reading: isVisible("reading"),
          secondaryReading: isVisible("secondaryReading"),
        }}
        onChange={onShownChange}
        className="px-1 mb-4"
      />
      <div
        className={cn(
          "grid grid-flow-col auto-cols-[minmax(14.5rem,1fr)] grid-rows-[repeat(5,auto)] overflow-x-auto snap-x border rounded-xl border-foreground/15 bg-muted/10",
          visible.length === 1 && "max-w-md"
        )}
      >
        {visible.map((cardType) => (
          <CardPanel
            key={cardType}
            cardType={cardType}
            word={words[cardType] ?? ""}
            card={cardOf(cardType)}
            now={now}
          />
        ))}
      </div>
      {visible.some((cardType) => hasReviews(cardOf(cardType))) && (
        <RatingsLegend className="px-1 mt-3 mb-2" />
      )}
    </div>
  );
};
