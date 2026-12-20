import type { ReactNode } from "react";
import { HintChip } from "@/components/common/HintChip";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useFlashHint } from "@/hooks/use-flash-hint";
import { cn } from "@/lib/utils";

/**
 * A big character (a card's kanji, a popover's part) that a click (or tap)
 * copies, with a "Copied 干" chip under it. `className` styles the
 * clickable box; `children` defaults to `text`.
 */
export const CopyableGlyph = ({
  text,
  className,
  children,
}: {
  text: string;
  className?: string;
  children?: ReactNode;
}) => {
  const { copy } = useCopyToClipboard();
  const hint = useFlashHint();

  return (
    <span className="relative inline-block">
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
        <HintChip
          key={hint.hint.key}
          className="-translate-x-1/2 left-1/2 -bottom-2"
          onDone={hint.done}
        >
          {hint.hint.text}
        </HintChip>
      )}
    </span>
  );
};
