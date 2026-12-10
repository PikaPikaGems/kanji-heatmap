import { KanjiCardLayout } from "@/components/sections/KanjiInfoCard/CardLayout";
import { cn } from "@/lib/utils";

/**
 * One placeholder, pulsing in step with the others: a soft grey fill, with a
 * dotted outline where the loaded item has one (word buttons, parts).
 */
const Bone = ({
  className,
  dotted = false,
}: {
  className: string;
  dotted?: boolean;
}) => (
  <span
    className={cn(
      "block animate-pulse bg-foreground/10",
      dotted && "border-2 border-dotted border-foreground/30",
      className
    )}
    aria-hidden
  />
);

/** A sample word slot: its reading (kana + highlighted pill), then the word. */
const WordBones = () => (
  <div className="flex flex-col items-center gap-2 px-1 py-1">
    <div className="flex items-center gap-1.5">
      <Bone className="w-5 h-4 rounded-full" />
      <Bone className="h-8 rounded-full w-14" />
    </div>
    <Bone dotted className="h-14 w-28 rounded-2xl" />
  </div>
);

/**
 * The reference card while its data loads, in the loaded card's own layout
 * so nothing jumps. The kanji is already known, so it shows at once and
 * bobs gently; the unknown parts pulse softly in neutral grey, shaped like
 * what replaces them.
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
          <Bone dotted className="w-12 h-14 rounded-2xl" />
          <Bone dotted className="w-12 h-14 rounded-2xl" />
        </div>
      }
      badges={
        <div className="flex gap-1.5">
          <Bone className="w-12 h-6 rounded-full" />
          <Bone className="w-12 h-6 rounded-full" />
          <Bone className="w-12 h-6 rounded-full" />
          <Bone className="w-12 h-6 rounded-full" />
        </div>
      }
    />
  </div>
);
