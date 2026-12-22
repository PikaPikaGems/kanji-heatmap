import { useState } from "react";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { PartGlyph } from "@/components/common/PartGlyph";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";
import { useSoundPart } from "@/kanji-worker/kanji-worker-hooks";
import type { SoundPartInfo } from "@/lib/kanji/kanji-worker-types";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";
import { SoundHintDialogContent } from "./SoundHintDialog";

/** Below this share of right kanji, "often" would oversell the hint (方). */
const OFTEN_SHARE = 2 / 3;

/** "Right for 4 of 5 kanji", opening the kanji it is and isn't right for. */
const SoundHintScore = ({
  part,
  sounds,
  info,
}: {
  part: string;
  sounds: string[];
  info: SoundPartInfo;
}) => {
  const [open, setOpen] = useState(false);
  // Off in a game, so the player stays in the round.
  const showActions = usePopoverActions();
  const total = info.right.length + info.wrong.length;
  const score = `Right for ${info.right.length} of ${total} kanji`;

  if (!showActions) {
    return <p className="text-xs font-bold leading-loose">{score}</p>;
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={cn(cnDottedUnderlineTrigger, "text-xs font-bold")}
      >
        {score}
      </DialogTrigger>
      <SoundHintDialogContent
        part={part}
        sounds={sounds}
        info={info}
        onOpenKanji={() => setOpen(false)}
      />
    </Dialog>
  );
};

/**
 * The sound hint in a sound part's popover. The sound is the one kanji with
 * the part have, not always the part's own: 主 is しゅ, but 注 柱 駐 are ちゅう.
 */
export const SoundHint = ({
  part,
  sounds,
  className,
}: {
  part: string;
  sounds: string[];
  className?: string;
}) => {
  const info = useSoundPart(part);
  const isWeak =
    info != null &&
    info.right.length / (info.right.length + info.wrong.length) < OFTEN_SHARE;
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 px-3 py-3 mx-auto text-center border max-w-xs rounded-xl border-lime-500/40 bg-lime-500/5",
        className
      )}
    >
      <p className="text-xs font-normal leading-snug whitespace-normal text-muted-foreground">
        Kanji with{" "}
        <span className="kanji-font">
          <PartGlyph part={part} />
        </span>{" "}
        can {isWeak ? "sometimes" : "often"} be read as
      </p>
      <div className="flex flex-wrap justify-center gap-1.5">
        {sounds.map((sound) => (
          <RomajiBadge
            key={sound}
            kana={sound}
            className="m-0 px-4 py-1 sm:py-1 text-2xl sm:text-2xl text-lime-700 dark:text-lime-400 hover:text-black dark:hover:text-black"
          />
        ))}
      </div>
      {info != null && (
        <SoundHintScore part={part} sounds={sounds} info={info} />
      )}
    </div>
  );
};
