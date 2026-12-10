import { GenericPopover } from "@/components/common/GenericPopover";
import type { ReactNode } from "react";
import type { BreakdownPiece } from "@/lib/kanji/kanji-breakdown";

/**
 * SMALL UPPERCASE KEYWORD, then the sound part's reading at a legible size.
 */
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
          className="text-4xl leading-tight text-center kanji-font"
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
 * Opens a popover of a kanji's parts, one per row with its keyword (the
 * sound part last, with the reading it hints at).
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
