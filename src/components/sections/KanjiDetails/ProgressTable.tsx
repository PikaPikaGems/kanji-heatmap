import type { CardType, ReviewPileItemView } from "engine-contract";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ALL_CARD_TYPES,
  CARD_TYPE_LABELS,
  cardProgress,
} from "@/lib/engine/card-types";
import { cnHatched } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { NONE, PROGRESS_FIELDS } from "./progress-fields";
import { CardTypeIcon, FieldLabel, FieldValue } from "./ProgressFieldParts";

/** The word each card asks about; `secondaryReading` is absent without a secondary word. */
export type ProgressTableWords = Partial<Record<CardType, string>>;

/** "No 2nd word": one hatched cell down the whole Reading II column. */
const NO_SECONDARY_WORD = "No 2nd word";

const ColumnHeader = ({ cardType }: { cardType: CardType }) => {
  return (
    <TableHead className="h-auto px-1.5 py-2 align-middle sm:px-3">
      <span className="flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase whitespace-nowrap text-foreground">
        <CardTypeIcon cardType={cardType} className="size-3.5 shrink-0" />
        {CARD_TYPE_LABELS[cardType]}
      </span>
    </TableHead>
  );
};

const TABLE_FIELDS = Object.values(PROGRESS_FIELDS);

/** The first row: what each card tests, above "Next review". */
const TARGET_FIELD = {
  label: "Target",
  definition:
    "What the card tests: the kanji you write (Writing), the main anchor word you read (Reading I) or the secondary one (Reading II).",
};

/**
 * A kanji's cards side by side (Writing, Reading I, Reading II), one field
 * per row, the first row being what each card tests. `item` is null when
 * there is nothing to show yet (logged out, or not in the review pile), which
 * fills every cell with its default. Without a secondary word the Reading II
 * column is one hatched "No 2nd word" cell. On phones the table scrolls
 * sideways instead of squeezing its columns.
 */
export const ProgressTable = ({
  item,
  words,
}: {
  item: ReviewPileItemView | null;
  words: ProgressTableWords;
}) => {
  const now = Date.now();
  const hasSecondary = words.secondaryReading != null;

  return (
    <div className="mt-4 overflow-hidden border rounded-xl border-foreground/10 bg-muted/10">
      <Table className="table-fixed min-w-[26rem]">
        <TableHeader>
          <TableRow className="border-foreground/10 bg-muted/30 hover:bg-muted/30">
            <TableHead className="w-[28%] h-auto px-2 py-2 text-[10px] font-bold tracking-wider uppercase align-middle sm:w-40 sm:px-3">
              Field
            </TableHead>
            {ALL_CARD_TYPES.map((cardType) => (
              <ColumnHeader key={cardType} cardType={cardType} />
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="border-dotted border-foreground/15 hover:bg-transparent">
            <TableCell className="px-2 py-1.5 text-left sm:px-3">
              <FieldLabel {...TARGET_FIELD} />
            </TableCell>
            {ALL_CARD_TYPES.map((cardType) => {
              if (cardType === "secondaryReading" && !hasSecondary) {
                return (
                  <TableCell
                    key={cardType}
                    rowSpan={TABLE_FIELDS.length + 1}
                    className={cn(
                      cnHatched,
                      "px-1.5 text-xs font-bold text-center align-middle text-muted-foreground sm:px-3"
                    )}
                  >
                    {NO_SECONDARY_WORD}
                  </TableCell>
                );
              }
              return (
                <TableCell
                  key={cardType}
                  className="px-1.5 py-1.5 text-lg text-left truncate kanji-font sm:px-3"
                >
                  {words[cardType] ?? NONE}
                </TableCell>
              );
            })}
          </TableRow>
          {TABLE_FIELDS.map(({ label, definition, cell }) => (
            <TableRow
              key={label}
              className="border-dotted border-foreground/15 hover:bg-transparent"
            >
              <TableCell className="px-2 py-1.5 text-left sm:px-3">
                <FieldLabel label={label} definition={definition} />
              </TableCell>
              {ALL_CARD_TYPES.map((cardType) => {
                if (cardType === "secondaryReading" && !hasSecondary) {
                  return null;
                }
                const card = item ? cardProgress(item, cardType) : null;
                return (
                  <TableCell
                    key={cardType}
                    className="px-1.5 py-1.5 text-xs font-bold text-left tabular-nums sm:px-3 sm:text-sm"
                  >
                    <FieldValue cell={cell(card, now)} />
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
