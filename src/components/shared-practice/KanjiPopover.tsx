import { GenericPopover } from "@/components/common/GenericPopover";
import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { JouyouGradeBadge } from "@/components/common/JouyouGradeBadge";
import { toJouyouGrade } from "@/lib/jouyou-grade";
import type { GetBasicKanjiInfo } from "@/lib/kanji/kanji-worker-types";
import { cn } from "@/lib/utils";
import { useState, type CSSProperties } from "react";
import { Brush, Eye } from "lucide-react";
import { badgeCnOutlineButton } from "@/components/ui/badge-utils";
import { WritingPracticeModal } from "@/components/production-practice-v1/WritingPracticeModal";
import { KanjiReadingBadges } from "./KanjiReadingBadges";
import { KanjiRecallInfoModal } from "./KanjiRecallInfoModal";
import { KanjiPartsRow } from "@/components/common/KanjiBreakdown";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";

/** Its parts, once the worker has them; nothing while it looks them up. */
const PopoverBreakdown = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;
  if (!info) return null;
  return (
    <KanjiPartsRow kanji={kanji} info={info} className="animate-fade-in-fast" />
  );
};

type KanjiBasicInfo = NonNullable<ReturnType<GetBasicKanjiInfo>>;

/** The popover and its two modals are never open together. */
type KanjiPopoverView = "closed" | "popover" | "practice" | "info";

/**
 * A kanji in running text that opens a popover with its level badges, it
 * enlarged, its keyword and its readings. Below a dotted rule, one row of
 * badges like the readings: its parts (tap for their meanings), an eye for a
 * modal of its words and parts, and a brush for stroke-order practice.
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
            {/* The kanji centred, with more information and writing practice
                in a column just left of it (the right column stays empty). */}
            <div className="grid items-center w-full mt-2 grid-cols-[1fr_auto_1fr]">
              <div className="flex flex-col items-end mr-3">
                <button
                  type="button"
                  className={badgeCnOutlineButton}
                  aria-label={`More about ${kanji}`}
                  title="More information"
                  onClick={() => setView("info")}
                >
                  {/* my-1: as tall as a line of reading text. */}
                  <Eye className="my-1 size-4" />
                </button>
                <button
                  type="button"
                  className={badgeCnOutlineButton}
                  aria-label={`Practice writing ${kanji}`}
                  title="Practice writing"
                  onClick={() => setView("practice")}
                >
                  <Brush className="my-1 size-4" />
                </button>
              </div>
              <span
                className="leading-none text-7xl kanji-font text-foreground"
                lang="ja"
              >
                {kanji}
              </span>
            </div>
            <span className="mt-3 text-sm font-bold text-foreground">
              {keyword}
            </span>
            <div className="w-full mt-3">
              <KanjiReadingBadges kanji={kanji} />
            </div>
            {/* The parts, each with its keyword. */}
            <div className="w-full pt-3 mt-3 border-t border-dotted">
              <PopoverBreakdown kanji={kanji} />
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
