import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";
import {
  toBreakdownPieces,
  type BreakdownPiece,
} from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";

/** SMALL UPPERCASE KEYWORD, then the sound part's reading at a legible size. */
const Keyword = ({ piece }: { piece: BreakdownPiece }) => (
  <span className="text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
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

const soundTitle = (piece: BreakdownPiece) =>
  piece.sound
    ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
    : undefined;

/**
 * A kanji's parts, the sound part last with the reading it hints at.
 * "list": one part per row, the parts in one column and their keywords
 * left-aligned beside them, so long keywords never push things around
 * (narrow spots, like a popover). "inline": one line, 日 DAY + 門 GATE · かん
 * (wide spots).
 */
export const KanjiBreakdown = ({
  kanji,
  info,
  layout,
  className,
}: {
  kanji: string;
  info: HoverItemReturnData;
  layout: "list" | "inline";
  className?: string;
}) => {
  const pieces = toBreakdownPieces(kanji, info);
  if (pieces.length === 0) return null;

  if (layout === "list") {
    return (
      <ul
        className={cn(
          "grid grid-cols-[auto_auto] items-center gap-x-3 gap-y-1.5 w-fit text-left",
          className
        )}
      >
        {pieces.map((piece) => (
          <li key={piece.part} className="contents" title={soundTitle(piece)}>
            <span
              className="text-2xl leading-tight text-center kanji-font"
              lang="ja"
            >
              {piece.part}
            </span>
            <Keyword piece={piece} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-2 gap-y-1",
        className
      )}
    >
      {pieces.map((piece, i) => (
        // The "+" wraps with the part after it, so no line ends on a "+".
        <span key={piece.part} className="flex items-center gap-x-2">
          {i > 0 && (
            <span aria-hidden className="text-sm text-muted-foreground">
              +
            </span>
          )}
          <span className="flex items-center gap-1.5" title={soundTitle(piece)}>
            <span className="text-3xl leading-none kanji-font" lang="ja">
              {piece.part}
            </span>
            <Keyword piece={piece} />
          </span>
        </span>
      ))}
    </div>
  );
};
