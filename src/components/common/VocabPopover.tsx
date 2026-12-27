import { useState, type ComponentProps } from "react";
import { GenericPopover } from "@/components/common/GenericPopover";
import {
  VocabPopoverContent,
  type VocabPopoverContentProps,
} from "@/components/common/VocabPopoverContent";
import { useSpeak } from "@/hooks/use-jp-speak";
import { readSpeakOnWordOpen } from "@/hooks/use-speak-on-word-open";

/**
 * A word's button (`trigger`) and the vocab popover it opens. Opening it also
 * says the word when "Say a word aloud when you open it" is on.
 */
export const VocabPopover = ({
  trigger,
  contentClassName,
  modal,
  focusOnOpen,
  ...contentProps
}: Pick<
  ComponentProps<typeof GenericPopover>,
  "trigger" | "contentClassName" | "modal" | "focusOnOpen"
> &
  VocabPopoverContentProps) => {
  const [open, setOpen] = useState(false);
  const speak = useSpeak(contentProps.word);

  return (
    <GenericPopover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // Inside the tap: iPhone only lets a page speak from one.
        if (next && readSpeakOnWordOpen()) speak();
      }}
      trigger={trigger}
      contentClassName={contentClassName}
      modal={modal}
      focusOnOpen={focusOnOpen}
      content={<VocabPopoverContent {...contentProps} />}
    />
  );
};
