import { KanjiCardLayout } from "@/components/sections/KanjiInfoCard/CardLayout";
import { cn } from "@/lib/utils";

/**
 * One placeholder, pulsing in step with the others: a grey fill, or a dashed
 * outline (for the parts and badges, which are outlined when loaded too).
 */
const Bone = ({
  className,
  outline = false,
}: {
  className: string;
  outline?: boolean;
}) => (
  <span
    className={cn(
      "block animate-pulse",
      outline
        ? "border-2 border-dashed border-foreground/25"
        : "bg-foreground/10",
      className
    )}
    aria-hidden
  />
);

/** A sample word slot: its kana, then the word button. */
const WordBones = () => (
  <div className="flex flex-col items-center gap-2 px-1 py-1">
    <Bone className="w-16 h-5 rounded-full" />
    <Bone className="h-14 w-28 rounded-2xl" />
  </div>
);

/**
 * The reference card while its data loads, in the loaded card's own layout
 * so nothing jumps. The kanji is already known, so it shows at once and
 * bobs gently; the unknown parts pulse softly, all in neutral grey.
 */
export const CardLoadingScreen = ({ kanji }: { kanji: string }) => (
  <div role="status" aria-label={`Loading ${kanji}`}>
    <KanjiCardLayout
      main={
        <div className="flex flex-col items-center py-2 pl-2 mr-4">
          <span className="inline-block text-[140px] leading-none kanji-font animate-kanji-bob">
            {kanji}
          </span>
          <Bone className="w-24 h-4 mt-5 rounded-full" />
          <Bone className="w-56 h-3.5 mt-3 rounded-full" />
        </div>
      }
      firstWord={<WordBones />}
      secondWord={<WordBones />}
      componentBreakdown={
        <div className="flex gap-2 my-1">
          <Bone outline className="w-12 h-14 rounded-2xl" />
          <Bone outline className="w-12 h-14 rounded-2xl" />
        </div>
      }
      badges={
        <div className="flex gap-1.5">
          <Bone outline className="w-12 h-6 rounded-full" />
          <Bone outline className="w-12 h-6 rounded-full" />
          <Bone outline className="w-12 h-6 rounded-full" />
          <Bone outline className="w-12 h-6 rounded-full" />
        </div>
      }
    />
  </div>
);
