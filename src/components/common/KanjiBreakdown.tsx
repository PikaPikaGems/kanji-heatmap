import { GenericPopover } from "@/components/common/GenericPopover";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";
import {
  toBreakdownPieces,
  type BreakdownPiece,
} from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";
import { badgeCnOutlineButton } from "@/components/ui/badge-utils";

/**
 * SMALL UPPERCASE KEYWORD, then the sound part's reading at a legible size.
 * The sound part's keyword starts with a lime dot, the lime of the phonetic
 * readings.
 */
const Keyword = ({ piece }: { piece: BreakdownPiece }) => (
  <span className="text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
    {piece.sound && (
      <span
        aria-hidden
        className="inline-block mr-1 align-middle rounded-full size-1.5 bg-lime-500 dark:bg-lime-400"
      />
    )}
    {piece.keyword}
    {piece.sound && (
      <>
        {" · "}
        <span className="text-xs normal-case kanji-font" lang="ja">
          {piece.sound}
        </span>
      </>
    )}
  </span>
);

/** One part per row: the parts in one column, their keywords beside them. */
const PartsList = ({ pieces }: { pieces: BreakdownPiece[] }) => (
  <span className="grid grid-cols-[auto_auto] items-center gap-x-3 gap-y-1.5 text-left">
    {pieces.map((piece) => (
      <span
        key={piece.part}
        className="contents"
        title={
          piece.sound
            ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
            : undefined
        }
      >
        <span
          className="text-2xl leading-tight text-center kanji-font"
          lang="ja"
        >
          {piece.part}
        </span>
        <Keyword piece={piece} />
      </span>
    ))}
  </span>
);

/**
 * The parts side by side, each with its keyword under it (and the sound
 * part's reading), wrapping onto a second line when there are many.
 */
export const KanjiPartsRow = ({
  kanji,
  info,
  className,
}: {
  kanji: string;
  info: HoverItemReturnData;
  className?: string;
}) => {
  const pieces = toBreakdownPieces(kanji, info);
  if (pieces.length === 0) return null;
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-center gap-x-4 gap-y-2",
        className
      )}
    >
      {pieces.map((piece) => (
        <div
          key={piece.part}
          className="flex flex-col items-center max-w-20"
          title={
            piece.sound
              ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
              : undefined
          }
        >
          <span className="text-2xl leading-tight kanji-font" lang="ja">
            {piece.part}
          </span>
          <span className="leading-tight text-center">
            <Keyword piece={piece} />
          </span>
        </div>
      ))}
    </div>
  );
};

/**
 * Just the parts as plain text, 日 · 門, the sound part last, with real
 * spaces around the dots.
 */
const PartsLine = ({ pieces }: { pieces: BreakdownPiece[] }) => (
  <span className="kanji-font whitespace-pre" lang="ja">
    {pieces.map((piece, i) => (
      <span key={piece.part}>
        {i > 0 && (
          <>
            {" "}
            <span aria-hidden className="text-muted-foreground">
              ·
            </span>{" "}
          </>
        )}
        {piece.part}
      </span>
    ))}
  </span>
);

/**
 * A kanji's parts as a short line, 日 · 門 (the sound part last). Clicking it
 * opens a popover with each part's keyword, and the reading the sound part
 * hints at.
 */
export const KanjiBreakdown = ({
  kanji,
  info,
  className,
}: {
  kanji: string;
  info: HoverItemReturnData;
  className?: string;
}) => {
  const pieces = toBreakdownPieces(kanji, info);
  if (pieces.length === 0) return null;

  return (
    <GenericPopover
      focusOnOpen={false}
      trigger={
        <button
          type="button"
          aria-label="What do the parts mean?"
          title="What do the parts mean?"
          className={cn(
            // Same badge as the readings above it.
            badgeCnOutlineButton,
            "data-[state=open]:bg-foreground/10",
            className
          )}
        >
          <PartsLine pieces={pieces} />
        </button>
      }
      contentClassName="w-auto px-4 py-3"
      content={<PartsList pieces={pieces} />}
    />
  );
};
