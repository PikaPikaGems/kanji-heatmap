import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";
import {
  toBreakdownPieces,
  type BreakdownPiece,
} from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";

const Keyword = ({ piece }: { piece: BreakdownPiece }) => (
  <span className="text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
    {piece.keyword}
    {piece.sound && (
      <>
        {" · "}
        <span className="normal-case kanji-font" lang="ja">
          {piece.sound}
        </span>
      </>
    )}
  </span>
);

/**
 * A kanji's parts as a short sum, e.g. 日 DAY + 門 GATE · かん. The sound
 * part comes last with the reading it hints at. "stacked" puts each keyword
 * under its part (narrow spots, like a popover); "inline" puts it beside the
 * part on one line (wider spots, like a modal).
 */
export const KanjiBreakdown = ({
  kanji,
  info,
  layout,
  className,
}: {
  kanji: string;
  info: HoverItemReturnData;
  layout: "stacked" | "inline";
  className?: string;
}) => {
  const pieces = toBreakdownPieces(kanji, info);
  if (pieces.length === 0) return null;

  const stacked = layout === "stacked";
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center",
        "gap-x-2 gap-y-1",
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
          <span
            className={cn(
              "flex items-center",
              stacked ? "flex-col" : "gap-1.5"
            )}
            title={
              piece.sound
                ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
                : undefined
            }
          >
            <span
              className={cn(
                "kanji-font leading-none",
                stacked ? "text-2xl" : "text-3xl"
              )}
              lang="ja"
            >
              {piece.part}
            </span>
            <Keyword piece={piece} />
          </span>
        </span>
      ))}
    </div>
  );
};
