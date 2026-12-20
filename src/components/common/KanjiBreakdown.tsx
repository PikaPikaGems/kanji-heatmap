import { GenericPopover } from "@/components/common/GenericPopover";
import type { ReactNode } from "react";
import type { BreakdownPiece } from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";
import { PartGlyph } from "@/components/common/PartGlyph";
import { CopiesBadge } from "@/components/common/CopiesBadge";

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
 * of its own.
 */
const PartsList = ({ pieces }: { pieces: BreakdownPiece[] }) => {
  const ordered = [
    ...pieces.filter((piece) => !isMultiCharacter(piece)),
    ...pieces.filter(isMultiCharacter),
  ];
  // A part the kanji has more than once gets its ×N centered above it, on a
  // row every part keeps (empty for the rest) so the glyphs stay in line.
  const hasCopies = pieces.some((piece) => piece.copies > 1);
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
          {hasCopies && (
            <span className="h-4">
              <CopiesBadge copies={piece.copies} className="static block" />
            </span>
          )}
          <span
            className="text-4xl leading-none whitespace-nowrap kanji-font"
            lang="ja"
          >
            <PartGlyph part={piece.part} />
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
    // The padding is inside the popover's scroll area, not around it: a
    // keyword whose font is taller than its line then has room below it,
    // instead of counting as overflow and showing a scrollbar.
    content={
      <div className="p-4">
        <PartsList pieces={pieces} />
      </div>
    }
  />
);
