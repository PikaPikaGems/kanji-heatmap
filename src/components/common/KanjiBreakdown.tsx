import { GenericPopover } from "@/components/common/GenericPopover";
import type { ReactNode } from "react";
import type { BreakdownPiece } from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";

/**
 * SMALL UPPERCASE KEYWORD, then on its own line the sound part's reading at
 * a legible size.
 */
const Keyword = ({ piece }: { piece: BreakdownPiece }) => (
  <span className="flex flex-col items-center text-[10px] font-normal leading-tight tracking-wide text-center uppercase text-muted-foreground">
    {piece.keyword}
    {piece.sound && (
      <span className="text-xs normal-case kanji-font" lang="ja">
        {piece.sound}
      </span>
    )}
  </span>
);

/** Up to three parts per row, each part above its keyword. */
const PartsList = ({ pieces }: { pieces: BreakdownPiece[] }) => (
  <span
    className={cn(
      "grid items-start gap-x-4 gap-y-3",
      pieces.length === 1 && "grid-cols-1",
      pieces.length === 2 && "grid-cols-[repeat(2,auto)]",
      pieces.length >= 3 && "grid-cols-[repeat(3,auto)]"
    )}
  >
    {pieces.map((piece) => (
      <span
        key={piece.part}
        className="flex flex-col items-center min-w-20 max-w-28 gap-1"
        title={
          piece.sound
            ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
            : undefined
        }
      >
        {/* A sound part can be several characters (ヨ冖又): one line, smaller. */}
        <span
          className={cn(
            "leading-none whitespace-nowrap kanji-font",
            [...piece.part].length > 1 ? "text-3xl" : "text-5xl"
          )}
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
 * Opens a popover of a kanji's parts, up to three a row, each above its
 * keyword (the sound part last, with the reading it hints at).
 */
export const KanjiPartsPopover = ({
  pieces,
  trigger,
}: {
  pieces: BreakdownPiece[];
  trigger: ReactNode;
}) => (
  <GenericPopover
    focusOnOpen={false}
    trigger={trigger}
    contentClassName="w-auto px-4 py-3"
    content={<PartsList pieces={pieces} />}
  />
);
