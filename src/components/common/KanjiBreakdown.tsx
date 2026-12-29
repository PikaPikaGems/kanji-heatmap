import { GenericPopover } from "@/components/common/GenericPopover";
import type { ReactNode } from "react";
import type { BreakdownPiece } from "@/lib/kanji/kanji-breakdown";
import { cn } from "@/lib/utils";
import { PartGlyph } from "@/components/common/PartGlyph";
import { CopyableGlyph } from "@/components/common/CopyableGlyph";
import { partCharacter } from "@/lib/kanji/part-character";
import { CopiesBadge } from "@/components/common/CopiesBadge";

/**
 * SMALL UPPERCASE KEYWORD, then on its own line the sound part's reading at
 * a legible size.
 */
const Keyword = ({ piece }: { piece: BreakdownPiece }) => (
  <span className="flex flex-col items-center gap-0.5 text-[10px] font-normal leading-tight tracking-wide text-center uppercase text-muted-foreground">
    {piece.keyword}
    {piece.sound && (
      <span
        className="text-xs normal-case whitespace-nowrap kanji-font"
        lang="ja"
      >
        {piece.sound}
      </span>
    )}
  </span>
);

/**
 * The parts wrapping in rows, in writing order, each above its keyword, in
 * columns at least as wide as their longest word, so neighbouring keywords
 * never touch (週: CIRCUMFERENCE, MOVEMENT). In a popover
 * (`copyable`) they are centered, about three a row, and a click (or tap) on
 * one copies it; otherwise they are plain text, lined up from the left.
 */
export const PartsList = ({
  pieces,
  copyable,
}: {
  pieces: BreakdownPiece[];
  copyable: boolean;
}) => (
  // Positioned: every part's "Copied" chip shows under the whole list.
  <span
    className={cn(
      "relative flex flex-wrap items-start gap-y-5",
      copyable
        ? "justify-center gap-x-4 max-w-[min(19rem,calc(100vw-5rem))]"
        : "gap-x-2"
    )}
  >
    {pieces.map((piece) => {
      const glyph = (
        <span lang="ja">
          <PartGlyph part={piece.part} />
        </span>
      );
      const glyphCn =
        "block p-1.5 text-4xl leading-none whitespace-nowrap rounded-xl kanji-font";
      return (
        <span
          key={piece.part}
          className="flex flex-col items-center gap-1 w-min min-w-20"
          title={
            piece.sound
              ? `Sound hint: kanji with ${piece.part} are often read ${piece.sound}`
              : undefined
          }
        >
          {copyable ? (
            <CopyableGlyph
              text={partCharacter(piece.part)}
              chipInParent
              className={glyphCn}
            >
              {glyph}
            </CopyableGlyph>
          ) : (
            <span className={glyphCn}>{glyph}</span>
          )}
          <Keyword piece={piece} />
          {/* A part the kanji has more than once: its ×N, below its keyword. */}
          <CopiesBadge copies={piece.copies} className="static mt-0.5" />
        </span>
      );
    })}
  </span>
);

/**
 * Opens a popover of a kanji's parts, wrapping in rows, each above its
 * keyword (the sound part with the reading it hints at).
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
      <div className="p-5 overflow-x-clip">
        <PartsList pieces={pieces} copyable />
      </div>
    }
  />
);
