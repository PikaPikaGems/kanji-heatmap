import type { ReactNode } from "react";
import type {
  CardProgress,
  CardType,
  ReviewPileItemView,
} from "engine-contract";
import { ShownCheckboxes } from "@/components/common/ShownCheckboxes";
import { StackedBar } from "@/components/common/StackedBar";
import { RATING_FILL } from "@/components/shared-practice/rating-border";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { RATINGS, totalRatings } from "@/lib/activity";
import {
  ALL_CARD_TYPES,
  CARD_TYPE_LABELS,
  cardProgress,
} from "@/lib/engine/card-types";
import {
  isCardStarted,
  MASTERY_LEVEL_LABELS,
  masteryProgress,
} from "@/lib/engine/mastery-metrics";
import { cn } from "@/lib/utils";
import {
  EmptyForgettingCurve,
  ForgettingCurveChart,
} from "./ForgettingCurveChart";
import { getForgettingCurve } from "./forgetting-curve";
import { PROGRESS_FIELDS } from "./progress-fields";
import { CardTypeIcon, FieldLabel, FieldValue } from "./ProgressFieldParts";
import type { ProgressTableWords } from "./ProgressTable";
import { RatingsLegend } from "./RatingCounts";

type FieldId = keyof typeof PROGRESS_FIELDS;

/** `card` is null when there is none yet, as in the table. */
type CardAtTime = { card: CardProgress | null; now: number };

const hasReviews = (card: CardProgress | null): card is CardProgress =>
  card != null && isCardStarted(card);

/** A detail: the field's name, then its value at the right edge. */
const DetailRow = ({ field, card, now }: CardAtTime & { field: FieldId }) => {
  const { label, definition, cell } = PROGRESS_FIELDS[field];
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-2 py-0.5">
      <FieldLabel label={label} definition={definition} />
      <span
        className={cn(
          "ml-auto text-xs tabular-nums",
          hasReviews(card) ? "font-bold" : "text-muted-foreground"
        )}
      >
        <FieldValue cell={cell(card, now)} />
      </span>
    </div>
  );
};

/** A section's one big value, with its name when the title doesn't say it. */
const MainValue = ({
  field,
  card,
  now,
  named,
}: CardAtTime & { field: FieldId; named?: boolean }) => {
  const { label, definition, cell } = PROGRESS_FIELDS[field];
  return (
    <div className="flex items-baseline gap-2">
      <span
        className={cn(
          "text-xl leading-snug",
          hasReviews(card) ? "font-bold" : "text-muted-foreground"
        )}
      >
        <FieldValue cell={cell(card, now)} />
      </span>
      {named && <FieldLabel label={label} definition={definition} />}
    </div>
  );
};

/** One kind of data in a panel, under a small quiet title. */
const PanelSection = ({
  title,
  field,
  children,
}: {
  title: string;
  /** The field the title names: its ⓘ goes after the title. */
  field?: FieldId;
  children: ReactNode;
}) => (
  <section className="p-3.5 border-t border-dotted first-of-type:border-t-0 border-foreground/20">
    <h5 className="mb-1 text-[11px] font-bold tracking-wider uppercase text-muted-foreground">
      {title}
      {field && (
        <span className="ml-1 font-normal tracking-normal normal-case">
          <FieldLabel
            label=""
            title={title}
            definition={PROGRESS_FIELDS[field].definition}
          />
        </span>
      )}
    </h5>
    {children}
  </section>
);

/** The unfilled part of a bar: a gray that shows on white and on black. */
const cnEmptyBar = "bg-foreground/15";

/** Fresh to Mastered as four blocks, filled as far as the card has come. */
const LevelBar = ({ level, share }: { level: number; share: number }) => (
  <div className="grid grid-cols-4 gap-0.5 my-2" aria-hidden>
    {MASTERY_LEVEL_LABELS.map((label, i) => {
      const filled = i < level ? 1 : i === level ? Math.max(share, 0.06) : 0;
      return (
        <div
          key={label}
          title={label}
          className={cn("h-2.5 overflow-hidden rounded-sm", cnEmptyBar)}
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
        <p className="mb-1.5 text-xs text-muted-foreground">
          Fresh after your first review
        </p>
      </>
    );
  }
  const { level, share, next } = masteryProgress(card, now);
  return (
    <>
      <LevelBar level={level} share={share} />
      <p className="mb-1.5 text-xs text-pretty text-muted-foreground">
        {next ?? "Top level reached"}
      </p>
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
  const ratings = card?.ratingsSummary ?? {};

  return (
    <article className="grid grid-rows-subgrid row-span-5 gap-0 overflow-hidden text-left border snap-start rounded-xl border-foreground/15 bg-muted/10">
      <header
        className={cn(
          "flex items-center justify-between gap-2 px-3.5 py-2.5",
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

      <PanelSection title="Mastery" field="mastery">
        <MainValue field="mastery" {...at} />
        <LevelProgress {...at} />
        <DetailRow field="state" {...at} />
      </PanelSection>

      <PanelSection title="Memory">
        <MainValue field="recall" named {...at} />
        {curve ? (
          <ForgettingCurveChart curve={curve} />
        ) : (
          <EmptyForgettingCurve />
        )}
        <DetailRow field="lastReviewed" {...at} />
        <DetailRow field="next" {...at} />
        <DetailRow field="stability" {...at} />
      </PanelSection>

      <PanelSection title="Difficulty" field="difficulty">
        <MainValue field="difficulty" {...at} />
        <DifficultyScale card={card} />
      </PanelSection>

      <PanelSection title="Track record">
        <MainValue field="accuracy" named {...at} />
        <StackedBar
          aria-hidden
          className={cn("h-2 my-2", cnEmptyBar)}
          total={totalRatings(ratings)}
          segments={RATINGS.map((rating) => ({
            key: rating,
            value: ratings[rating] ?? 0,
            cn: RATING_FILL[rating],
          }))}
        />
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

  const onShownChange = (changed: CardType, checked: boolean) => {
    for (const cardType of available) {
      setShown(cardType, cardType === changed ? checked : isVisible(cardType));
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
        lastTitle="At least one card stays shown"
        className="px-1 mb-4"
      />
      <div
        className={cn(
          "grid grid-flow-col grid-rows-[repeat(5,auto)] gap-x-3 overflow-x-auto snap-x",
          visible.length === 1
            ? "auto-cols-[minmax(0,28rem)]"
            : "auto-cols-[minmax(13.5rem,1fr)]"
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
