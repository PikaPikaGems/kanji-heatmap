import { useState } from "react";
import { badgeVariants } from "@/components/ui/badge-utils";
import { UNOFFICIAL_READING_EMOJI } from "@/lib/kanji/anchor-words";
import { cn } from "@/lib/utils";
import { translateValue } from "@/lib/wanakana-adapter";
import { useSpeakWithStatus } from "@/hooks/use-jp-speak";

export const RomajiBadge = ({
  kana,
  className,
  showFocusRing = true,
  dimAfterDot = false,
  dim = false,
  unofficial = false,
}: {
  kana: string;
  className?: string;
  showFocusRing?: boolean;
  /** Lighten the okurigana (everything from the first "." on). */
  dimAfterDot?: boolean;
  /** Lighten the whole text (the border keeps its shade). */
  dim?: boolean;
  /** Marks the reading as not official: a dashed border and an emoji. */
  unofficial?: boolean;
}) => {
  const [isKana, setIsKana] = useState(true);
  // Readings mark okurigana and affixes (ね.る, い。く, -がた); the AI voice
  // goes almost silent on "。", so speak the word without them.
  const { speak, status } = useSpeakWithStatus(kana.replace(/[-.。]/g, ""));
  // Only the AI voice has a wait before audio starts.
  const preparing = status === "preparing";

  const text = isKana ? kana : translateValue(kana, "romaji");
  const dotAt = dimAfterDot && !dim ? text.search(/[.。]/) : -1;
  const content =
    dotAt < 0 ? (
      text
    ) : (
      <>
        {text.slice(0, dotAt)}
        <span className="opacity-60">{text.slice(dotAt)}</span>
      </>
    );

  return (
    <button
      type="button"
      className={cn(
        badgeVariants({ variant: "outline" }),
        "m-1 py-1 sm:py-2 px-3 cursor-pointer whitespace-nowrap",
        "hover:bg-neon-accent hover:text-black",
        "outline-none focus:outline-none focus:ring-0 focus:ring-offset-0",
        showFocusRing
          ? "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          : "focus-visible:ring-0 focus-visible:ring-offset-0",
        "text-lg sm:text-xl",
        unofficial && "border-dashed",
        className,
        isKana && "kanji-font",
        preparing && "animate-voice-preparing"
      )}
      aria-label={`Play reading and toggle kana or romaji for ${kana}${unofficial ? " (not an official reading)" : ""}`}
      aria-pressed={!isKana}
      aria-busy={preparing}
      onClick={() => {
        setIsKana((prev) => !prev);
        speak();
      }}
    >
      {dim ? <span className="opacity-60">{content}</span> : content}
      {unofficial && (
        <span className="ml-1.5 text-sm">{UNOFFICIAL_READING_EMOJI}</span>
      )}
    </button>
  );
};
