import { Bookmark, BookmarkX } from "lucide-react";
import { createPortal } from "react-dom";
import { HintChip } from "@/components/common/HintChip";
import { clearBookmarkHint, useBookmarkHint } from "./bookmark-hint";

/**
 * "Bookmarked" / "Bookmark removed" over the top edge of the tapped tile,
 * where a finger doesn't cover it. In the body, placed on the page (not the
 * viewport), so it scrolls along with its tile.
 */
export const BookmarkHintChip = () => {
  const hint = useBookmarkHint();
  if (!hint) return null;
  const isAdded = hint.change === "added";

  return createPortal(
    <div
      className="pointer-events-none absolute z-20 w-40 -translate-x-1/2"
      // Clamped so the chip stays on screen for tiles at the left/right edge.
      style={{
        top: hint.y,
        left: `clamp(5.5rem, ${hint.x}px, calc(100% - 5.5rem))`,
      }}
    >
      <HintChip
        key={hint.key}
        tone={isAdded ? "success" : "muted"}
        className="inset-x-0 mx-auto -top-3 flex w-fit items-center gap-1"
        onDone={clearBookmarkHint}
      >
        {isAdded ? (
          <Bookmark className="size-3 fill-current" aria-hidden="true" />
        ) : (
          <BookmarkX className="size-3" aria-hidden="true" />
        )}
        {isAdded ? "Bookmarked" : "Bookmark removed"}
      </HintChip>
    </div>,
    document.body
  );
};
