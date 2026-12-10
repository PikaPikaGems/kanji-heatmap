import { GenericPopover } from "@/components/common/GenericPopover";
import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { JouyouGradeBadge } from "@/components/common/JouyouGradeBadge";
import { toJouyouGrade } from "@/lib/jouyou-grade";
import type { GetBasicKanjiInfo } from "@/lib/kanji/kanji-worker-types";
import { cn } from "@/lib/utils";
import { useState, type CSSProperties } from "react";
import { CircleHelp } from "lucide-react";
import { WritingPracticeModal } from "@/components/production-practice-v1/WritingPracticeModal";
import { KanjiReadingBadges } from "./KanjiReadingBadges";
import { KanjiRecallInfoModal } from "./KanjiRecallInfoModal";
import { KanjiBreakdown } from "@/components/common/KanjiBreakdown";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";

/** Its parts, once the worker has them; nothing while it looks them up. */
const PopoverBreakdown = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;
  if (!info) return null;
  return (
    <KanjiBreakdown
      kanji={kanji}
      info={info}
      layout="list"
      className="mx-auto animate-fade-in-fast"
    />
  );
};

type KanjiBasicInfo = NonNullable<ReturnType<GetBasicKanjiInfo>>;

/** The popover and its two modals are never open together. */
type KanjiPopoverView = "closed" | "popover" | "practice" | "info";

/**
 * A kanji in running text that opens a popover with its level badges, it
 * enlarged, its keyword, its readings, its parts,
 * then "Practice writing" (the stroke-order practice modal). A ? beside the
 * keyword opens a modal of its words and parts.
 */
export const KanjiPopover = ({
  kanji,
  info,
  className,
  style,
}: {
  kanji: string;
  info: KanjiBasicInfo;
  className?: string;
  style?: CSSProperties;
}) => {
  const { keyword, jlpt, jouyouGrade } = info;
  const hasJouyou = toJouyouGrade(jouyouGrade) !== -1;
  const [view, setView] = useState<KanjiPopoverView>("closed");
  return (
    <>
      <GenericPopover
        open={view === "popover"}
        onOpenChange={(open) => setView(open ? "popover" : "closed")}
        // Inside a drawer: modal, or the popover can't be clicked.
        modal
        // Don't highlight the first badge when it opens.
        focusOnOpen={false}
        trigger={
          <button
            type="button"
            className={cn(
              "cursor-pointer rounded-lg transition-colors hover:bg-foreground/10 active:bg-foreground/20",
              className
            )}
            style={style}
            aria-label={`${kanji}: ${keyword}`}
          >
            {kanji}
          </button>
        }
        contentClassName="w-auto min-w-28 max-w-[min(17rem,calc(100vw-1.5rem))] p-0"
        content={
          <div className="flex flex-col items-center px-4 pt-4 pb-3 text-center">
            {/* Same badges as the kanji drawer's general information. */}
            <div className="flex flex-wrap justify-center">
              {jlpt && <JLPTBadge jlpt={jlpt} />}
              {hasJouyou && <JouyouGradeBadge jouyouGrade={jouyouGrade!} />}
            </div>
            <span
              className="mt-2 leading-none text-8xl kanji-font text-foreground"
              lang="ja"
            >
              {kanji}
            </span>
            {/* Padding on both sides keeps the keyword centered under the
                kanji, with room for the ? on its right. */}
            <span className="relative mt-3 text-sm font-bold px-7 text-foreground">
              {keyword}
              <button
                type="button"
                aria-label={`More about ${kanji}`}
                title="More information"
                onClick={() => setView("info")}
                className="absolute right-0 p-1 transition-colors -translate-y-1/2 rounded-full top-1/2 text-muted-foreground hover:text-foreground hover:bg-foreground/10"
              >
                <CircleHelp className="size-4" />
              </button>
            </span>
            {/* Readings, then parts, each its own band between dotted rules. */}
            <div className="w-full mt-3">
              <KanjiReadingBadges kanji={kanji} />
            </div>
            <div className="w-full py-3 mt-3 border-y border-dotted empty:hidden">
              <PopoverBreakdown kanji={kanji} />
            </div>
            <button
              type="button"
              className="mt-3 text-xs underline text-muted-foreground decoration-dotted underline-offset-4 hover:text-foreground"
              onClick={() => setView("practice")}
            >
              Practice writing
            </button>
          </div>
        }
      />
      <WritingPracticeModal
        open={view === "practice"}
        onOpenChange={(open) => setView(open ? "practice" : "closed")}
        kanji={kanji}
      />
      <KanjiRecallInfoModal
        open={view === "info"}
        onOpenChange={(open) => setView(open ? "info" : "closed")}
        kanji={kanji}
        keyword={keyword}
      />
    </>
  );
};
