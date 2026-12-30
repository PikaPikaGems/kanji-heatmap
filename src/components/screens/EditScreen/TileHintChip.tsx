import type { ComponentProps, ReactNode } from "react";
import { Bookmark, BookmarkX, ListMinus, ListPlus } from "lucide-react";
import { createPortal } from "react-dom";
import { HintChip } from "@/components/common/HintChip";
import { clearTileHint, type TileHintKind, useTileHint } from "./tile-hint";

const HINTS: Record<
  TileHintKind,
  {
    text: string;
    tone: ComponentProps<typeof HintChip>["tone"];
    icon?: ReactNode;
  }
> = {
  bookmarked: {
    text: "Bookmarked",
    tone: "success",
    icon: <Bookmark className="size-3 fill-current" aria-hidden="true" />,
  },
  unbookmarked: {
    text: "Removed",
    tone: "muted",
    icon: <BookmarkX className="size-3" aria-hidden="true" />,
  },
  "pile-added": {
    text: "Added",
    tone: "success",
    icon: <ListPlus className="size-3" aria-hidden="true" />,
  },
  "pile-removed": {
    text: "Removed",
    tone: "muted",
    icon: <ListMinus className="size-3" aria-hidden="true" />,
  },
  "no-word": { text: "No anchor word for", tone: "warning" },
};

/**
 * "Bookmarked 四" / "Removed 四" over the top edge of the tapped tile,
 * where a finger doesn't cover it. In the body, placed on the page (not the
 * viewport), so it scrolls along with its tile.
 */
export const TileHintChip = () => {
  const hint = useTileHint();
  if (!hint) return null;
  const { text, tone, icon } = HINTS[hint.kind];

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
        tone={tone}
        className="inset-x-0 mx-auto -top-3 flex w-fit items-center gap-1"
        onDone={clearTileHint}
      >
        {icon}
        {text} {hint.kanji}
      </HintChip>
    </div>,
    document.body
  );
};
