import { GenericPopover } from "@/components/common/GenericPopover";
import { FrequencyBadges } from "@/components/common/freq/FrequencyBadges";
import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { JouyouGradeBadge } from "@/components/common/JouyouGradeBadge";
import { toJouyouGrade } from "@/lib/jouyou-grade";
import type { GetBasicKanjiInfo } from "@/lib/kanji/kanji-worker-types";
import { cn } from "@/lib/utils";
import { useState, type CSSProperties } from "react";
import { Eye } from "lucide-react";
import { WritingPracticeModal } from "@/components/production-practice-v1/WritingPracticeModal";
import { KanjiReadingBadges } from "./KanjiReadingBadges";
import { KanjiRecallInfoModal } from "./KanjiRecallInfoModal";

type KanjiBasicInfo = NonNullable<ReturnType<GetBasicKanjiInfo>>;

/** The popover and its two modals are never open together. */
type KanjiPopoverView = "closed" | "popover" | "practice" | "info";

/**
 * A kanji in running text that opens a popover with its level badges, it
 * enlarged, its keyword, its readings, its frequency badges, then "Practice
 * writing now" (the stroke-order practice modal). An eye button in the
 * corner opens a modal of its words and parts, with no links out.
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
  const { keyword, jlpt, jouyouGrade, frequency } = info;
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
          <div className="relative flex flex-col items-center gap-1 px-1 py-3 text-center">
            <button
              type="button"
              aria-label={`More about ${kanji}`}
              title="More information"
              className="absolute flex items-center justify-center transition-colors border border-dashed rounded-full top-2 right-2 size-7 text-muted-foreground border-foreground/20 hover:text-black hover:bg-neon-accent hover:border-solid hover:border-neon-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setView("info")}
            >
              <Eye className="size-4" aria-hidden />
            </button>
            {/* Same badges as the kanji drawer's general information. */}
            <div className="flex flex-wrap justify-center">
              {jlpt && <JLPTBadge jlpt={jlpt} />}
              {hasJouyou && <JouyouGradeBadge jouyouGrade={jouyouGrade!} />}
            </div>
            <span className="text-8xl kanji-font text-foreground" lang="ja">
              {kanji}
            </span>
            <span className="pt-1 text-sm font-bold text-foreground">
              {keyword}
            </span>
            <KanjiReadingBadges kanji={kanji} />
            <div className="flex flex-wrap justify-center pb-3 border-b border-dotted">
              <FrequencyBadges frequency={frequency} />
            </div>
            <button
              type="button"
              className="my-3 text-xs underline text-muted-foreground decoration-dotted underline-offset-4 hover:text-foreground"
              onClick={() => setView("practice")}
            >
              Practice writing now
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
