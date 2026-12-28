import type { ReactNode } from "react";
import { HintChip } from "@/components/common/HintChip";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useFlashHint } from "@/hooks/use-flash-hint";
import { cn } from "@/lib/utils";

/**
 * A big character (a card's kanji, a popover's part) that a click (or tap)
 * copies, with a "Copied 干" chip under it. `className` styles the
 * clickable box; `children` defaults to `text`. `chipInParent` puts the chip
 * under the nearest positioned parent instead, for a character too close to a
 * popover's edge for its own.
 */
export const CopyableGlyph = ({
  text,
  className,
  chipInParent = false,
  children,
}: {
  text: string;
  className?: string;
  chipInParent?: boolean;
  children?: ReactNode;
}) => {
  const { copy } = useCopyToClipboard();
  const hint = useFlashHint();

  return (
    <span className={cn("inline-block", !chipInParent && "relative")}>
      <button
        type="button"
        className={cn(
          "select-none cursor-copy transition-colors duration-200 hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
        title="Click to copy"
        aria-label={`Copy ${text}`}
        onClick={(e) => {
          void copy(text, e);
          hint.show(`Copied ${text}`);
        }}
      >
        {children ?? text}
      </button>
      {hint.hint && (
        // Centred by its own box: the chip's slide-in sets its transform, which
        // would undo a translate on the chip itself.
        <span className="absolute z-20 -translate-x-1/2 pointer-events-none left-1/2 -bottom-2">
          <HintChip
            key={hint.hint.key}
            className="static block"
            onDone={hint.done}
          >
            {hint.hint.text}
          </HintChip>
        </span>
      )}
    </span>
  );
};
