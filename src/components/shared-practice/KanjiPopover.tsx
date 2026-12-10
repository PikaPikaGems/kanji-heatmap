import { GenericPopover } from "@/components/common/GenericPopover";
import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { JouyouGradeBadge } from "@/components/common/JouyouGradeBadge";
import { toJouyouGrade } from "@/lib/jouyou-grade";
import type { GetBasicKanjiInfo } from "@/lib/kanji/kanji-worker-types";
import { cn } from "@/lib/utils";
import { useState, type CSSProperties } from "react";
import { Brush, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WritingPracticeModal } from "@/components/production-practice-v1/WritingPracticeModal";
import { KanjiReadingBadges } from "./KanjiReadingBadges";
import { KanjiRecallInfoModal } from "./KanjiRecallInfoModal";
import { KanjiBreakdown } from "@/components/common/KanjiBreakdown";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";
import { toBreakdownPieces } from "@/lib/kanji/kanji-breakdown";

/**
 * Its parts and a "·" before the buttons, once the worker has them; nothing
 * while it looks them up or when the kanji has no parts.
 */
const PopoverBreakdown = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;
  if (!info || toBreakdownPieces(kanji, info).length === 0) return null;
  return (
    <>
      <KanjiBreakdown
        kanji={kanji}
        info={info}
        className="animate-fade-in-fast"
      />
      <span aria-hidden className="text-muted-foreground">
        ·
      </span>
    </>
  );
};

type KanjiBasicInfo = NonNullable<ReturnType<GetBasicKanjiInfo>>;

/** The popover and its two modals are never open together. */
type KanjiPopoverView = "closed" | "popover" | "practice" | "info";

/**
 * A kanji in running text that opens a popover with its level badges, it
 * enlarged, its keyword and its readings. Below a dotted rule, one row: its
 * parts (tap for their meanings), an eye button for a modal of its words
 * and parts, and a brush button for stroke-order practice.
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
          <div className="flex flex-col items-center p-4 text-center">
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
            <span className="mt-3 text-sm font-bold text-foreground">
              {keyword}
            </span>
            <div className="w-full mt-3">
              <KanjiReadingBadges kanji={kanji} />
            </div>
            {/* The parts (tap for their meanings), then more about the
                kanji and writing practice. */}
            <div className="flex items-center justify-center w-full gap-2 pt-3 mt-3 border-t border-dotted">
              <PopoverBreakdown kanji={kanji} />
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="iconXl"
                  aria-label={`More about ${kanji}`}
                  title="More information"
                  onClick={() => setView("info")}
                >
                  <Eye />
                </Button>
                <Button
                  variant="outline"
                  size="iconXl"
                  aria-label={`Practice writing ${kanji}`}
                  title="Practice writing"
                  onClick={() => setView("practice")}
                >
                  <Brush />
                </Button>
              </div>
            </div>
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
