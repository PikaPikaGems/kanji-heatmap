import { GenericPopover } from "@/components/common/GenericPopover";
import type { ReactNode } from "react";
import type { BreakdownPiece } from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";

const isMultiCharacter = (piece: BreakdownPiece) => [...piece.part].length > 1;

/**
 * SMALL UPPERCASE KEYWORD, then on its own line the sound part's reading at
 * a legible size.
 */
const Keyword = ({ piece }: { piece: BreakdownPiece }) => (
  <span
    className={cn(
      "flex flex-col items-center text-[10px] font-normal leading-tight tracking-wide text-center uppercase text-muted-foreground",
      // A multi-character part has a row of its own: no need to wrap.
      !isMultiCharacter(piece) && "max-w-16"
    )}
  >
    {piece.keyword}
    {piece.sound && (
      <span className="text-xs normal-case kanji-font" lang="ja">
        {piece.sound}
      </span>
    )}
  </span>
);

/**
 * The parts wrapping in rows (about three a row), each above its keyword.
 * A part of several characters (寝's sound part ヨ冖又) goes last, on a row
 * of its own. `after` ends the row (the parts graph icon).
 */
const PartsList = ({
  pieces,
  after,
}: {
  pieces: BreakdownPiece[];
  after?: ReactNode;
}) => {
  const ordered = [
    ...pieces.filter((piece) => !isMultiCharacter(piece)),
    ...pieces.filter(isMultiCharacter),
  ];
  return (
    <span className="flex flex-wrap items-start justify-center gap-x-2 gap-y-4 max-w-56">
      {ordered.map((piece) => (
        <span
          key={piece.part}
          className={cn(
            "flex flex-col items-center gap-1.5 min-w-16",
            isMultiCharacter(piece) && "basis-full"
          )}
          title={
            piece.sound
              ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
              : undefined
          }
        >
          <span
            className="text-4xl leading-none whitespace-nowrap kanji-font"
            lang="ja"
          >
            {piece.part}
          </span>
          <Keyword piece={piece} />
        </span>
      ))}
      {after}
    </span>
  );
};

/**
 * Opens a popover of a kanji's parts, wrapping in rows, each above its
 * keyword (the sound part last, with the reading it hints at).
 */
export const KanjiPartsPopover = ({
  pieces,
  trigger,
  after,
}: {
  pieces: BreakdownPiece[];
  trigger: ReactNode;
  after?: ReactNode;
}) => (
  <GenericPopover
    focusOnOpen={false}
    trigger={trigger}
    contentClassName="w-auto p-4"
    content={<PartsList pieces={pieces} after={after} />}
  />
);
