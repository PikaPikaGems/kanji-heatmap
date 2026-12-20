import { cn } from "@/lib/utils";

/**
 * How many times a kanji has a part (林: 木 ×2), as a small pill.
 * `className` places it: on a chip's top right corner (the chip is
 * `relative`), or `static` below a part's keyword so it hides no stroke.
 * Nothing for a part the kanji has once.
 */
export const CopiesBadge = ({
  copies,
  className,
}: {
  copies: number;
  className: string;
}) => {
  if (copies < 2) return null;
  return (
    <span
      className={cn(
        "absolute px-1.5 py-0.5 font-sans text-xs font-bold leading-none rounded-full bg-foreground text-background",
        className
      )}
      title={`Written ${copies} times`}
    >
      ×{copies}
    </span>
  );
};
