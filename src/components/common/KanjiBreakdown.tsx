import { GenericPopover } from "@/components/common/GenericPopover";
import type { ReactNode } from "react";
import type { BreakdownPiece } from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";
import { PartGlyph } from "@/components/common/PartGlyph";
import { CopyableGlyph } from "@/components/common/CopyableGlyph";
import { partCharacter } from "@/lib/kanji/part-character";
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
 * The parts wrapping in rows (about three a row), each above its keyword; a
 * click (or tap) on one copies it.
 * A part of several characters (寝's sound part ヨ冖又) goes last, on a row
 * of its own.
 */
const PartsList = ({ pieces }: { pieces: BreakdownPiece[] }) => {
  const ordered = [
    ...pieces.filter((piece) => !isMultiCharacter(piece)),
    ...pieces.filter(isMultiCharacter),
  ];
  return (
    // Positioned: every part's "Copied" chip shows under the whole list.
    <span className="relative flex flex-wrap items-start justify-center gap-x-2 gap-y-4 max-w-56">
      {ordered.map((piece) => (
        <span
          key={piece.part}
          className={cn(
            "flex flex-col items-center gap-0.5 min-w-16",
            isMultiCharacter(piece) && "basis-full"
          )}
          title={
            piece.sound
              ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
              : undefined
          }
        >
          <CopyableGlyph
            text={partCharacter(piece.part)}
            chipInParent
            className="block p-1.5 text-4xl leading-none whitespace-nowrap rounded-xl kanji-font"
          >
            <span lang="ja">
              <PartGlyph part={piece.part} />
            </span>
          </CopyableGlyph>
          <Keyword piece={piece} />
          {/* A part the kanji has more than once: its ×N, below its keyword. */}
          <CopiesBadge copies={piece.copies} className="static" />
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
      <div className="p-4 overflow-x-clip">
        <PartsList pieces={pieces} />
      </div>
    }
  />
);
