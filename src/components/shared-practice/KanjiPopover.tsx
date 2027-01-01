import { CopyableGlyph } from "@/components/common/CopyableGlyph";
import { GenericPopover } from "@/components/common/GenericPopover";
import { JLPTBadge } from "@/components/common/jlpt/JLPTBadge";
import { JouyouGradeBadge } from "@/components/common/JouyouGradeBadge";
import { FrequencyBadges } from "@/components/common/freq/FrequencyBadges";
import { toJouyouGrade } from "@/lib/jouyou-grade";
import type { GetBasicKanjiInfo } from "@/lib/kanji/kanji-worker-types";
import { cn } from "@/lib/utils";
import { useState, type CSSProperties } from "react";
import { Blocks, Brush, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WritingPracticeModal } from "@/components/production-practice-v1/WritingPracticeModal";
import { KanjiReadingBadges } from "./KanjiReadingBadges";
import { KanjiRecallInfoModal } from "./KanjiRecallInfoModal";
import { KanjiPartsPopover } from "@/components/common/KanjiBreakdown";
import {
  GlyphGraphIconButton,
  GlyphGraphModal,
} from "@/components/common/GlyphGraphModal";
import { toBreakdownPieces } from "@/lib/kanji/kanji-breakdown";
import { useKanjiInfo } from "@/kanji-worker/kanji-worker-hooks";
import type { HoverItemReturnData } from "@/lib/kanji/kanji-info-types";

/** The popover and its three modals are never open together. */
type KanjiPopoverView = "closed" | "popover" | "practice" | "info" | "graph";

/**
 * Opens a popover of its parts. Not shown for a kanji without parts, nor
 * while the worker looks them up.
 */
const PartsButton = ({ kanji }: { kanji: string }) => {
  const hover = useKanjiInfo(kanji, "hover-card");
  const info = hover.data as HoverItemReturnData | null;
  const pieces = info ? toBreakdownPieces(kanji, info) : [];
  if (pieces.length === 0) return null;
  return (
    <KanjiPartsPopover
      pieces={pieces}
      trigger={
        <Button
          variant="outline"
          size="iconXl"
          aria-label={`Parts of ${kanji}`}
          title="Parts"
          className="animate-fade-in-fast"
        >
          <Blocks />
        </Button>
      }
    />
  );
};

type KanjiBasicInfo = NonNullable<ReturnType<GetBasicKanjiInfo>>;

/**
 * A kanji in running text that opens a popover with its level badges, it
 * enlarged, its keyword, its readings and its frequency badges. Below them,
 * one row of icon buttons: the parts graph (filled, so it stands out), an
 * eye for a modal of its words and parts, a brush for stroke-order practice,
 * and blocks for a popover of its parts.
 */
export const KanjiPopover = ({
  kanji,
  info,
  className,
  style,
  showInfoButton = true,
}: {
  kanji: string;
  info: KanjiBasicInfo;
  className?: string;
  style?: CSSProperties;
  /** The eye button. Off where its words would be too much, e.g. in hints. */
  showInfoButton?: boolean;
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
        // One fixed width, so switching a reading to romaji can't resize it:
        // room for four 4-digit frequency badges in their widest style.
        contentClassName="w-[min(20rem,calc(100vw-2rem))] p-0"
        content={
          <div className="flex flex-col items-center p-4 text-center">
            {/* The same badges as the kanji drawer's general information. */}
            <div className="flex flex-wrap justify-center">
              {jlpt && <JLPTBadge jlpt={jlpt} />}
              {hasJouyou && <JouyouGradeBadge jouyouGrade={jouyouGrade!} />}
            </div>
            {/* A click (or tap) copies the kanji, as on the reference card. */}
            <CopyableGlyph
              text={kanji}
              className="block px-3 mt-2 leading-none text-8xl kanji-font text-foreground rounded-3xl"
            >
              <span lang="ja">{kanji}</span>
            </CopyableGlyph>
            <span className="mt-3 text-sm font-bold text-foreground">
              {keyword}
            </span>
            <div className="w-full mt-3">
              <KanjiReadingBadges kanji={kanji} />
            </div>
            {/* Its frequency ranks, as on the kanji card. They may use some of
                the side padding, to stay on one row on small phones. */}
            {frequency && (
              <div className="mt-2 -mx-3">
                <FrequencyBadges frequency={frequency} />
              </div>
            )}
            {/* The parts graph, more information, writing practice and the
                parts. */}
            <div className="flex items-center justify-center gap-2 mt-4 w-full">
              <GlyphGraphIconButton
                kanji={kanji}
                onClick={() => setView("graph")}
              />
              {showInfoButton && (
                <Button
                  variant="outline"
                  size="iconXl"
                  aria-label={`More about ${kanji}`}
                  title="More information"
                  onClick={() => setView("info")}
                >
                  <Eye />
                </Button>
              )}
              <Button
                variant="outline"
                size="iconXl"
                aria-label={`Practice writing ${kanji}`}
                title="Practice writing"
                onClick={() => setView("practice")}
              >
                <Brush />
              </Button>
              <PartsButton kanji={kanji} />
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
      <GlyphGraphModal
        open={view === "graph"}
        onOpenChange={(open) => setView(open ? "graph" : "closed")}
        kanji={kanji}
        keyword={keyword}
      />
    </>
  );
};
