import { GenericPopover } from "@/components/common/GenericPopover";
import type { ReactNode } from "react";
import type { BreakdownPiece } from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";

/**
 * SMALL UPPERCASE KEYWORD, then on its own line the sound part's reading at
 * a legible size.
 */
const Keyword = ({ piece }: { piece: BreakdownPiece }) => (
  <span className="flex flex-col items-center max-w-20 text-[10px] font-normal leading-tight tracking-wide text-center uppercase text-muted-foreground">
    {piece.keyword}
    {piece.sound && (
      <span className="text-xs normal-case kanji-font" lang="ja">
        {piece.sound}
      </span>
    )}
  </span>
);

const isMultiCharacter = (piece: BreakdownPiece) => [...piece.part].length > 1;

/**
 * The parts wrapping in rows (about three a row), each above its keyword.
 * A part of several characters (寝's sound part ヨ冖又) goes last, on a row
 * of its own.
 */
const PartsList = ({ pieces }: { pieces: BreakdownPiece[] }) => {
  const ordered = [
    ...pieces.filter((piece) => !isMultiCharacter(piece)),
    ...pieces.filter(isMultiCharacter),
  ];
  return (
    <span className="flex flex-wrap items-start justify-center gap-x-3 gap-y-4 max-w-72">
      {ordered.map((piece) => (
        <span
          key={piece.part}
          className={cn(
            "flex flex-col items-center gap-1.5 min-w-20",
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
}: {
  pieces: BreakdownPiece[];
  trigger: ReactNode;
}) => (
  <GenericPopover
    focusOnOpen={false}
    trigger={trigger}
    contentClassName="w-auto p-6"
    content={<PartsList pieces={pieces} />}
  />
);
