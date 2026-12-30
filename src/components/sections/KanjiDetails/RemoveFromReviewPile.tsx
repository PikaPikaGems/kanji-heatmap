import { useState } from "react";
import type { ReviewPileItemView } from "engine-contract";
import { Trash2 } from "lucide-react";
import { TextActionButton } from "@/components/common/AiActionButtons";
import { RemoveFromPileDialog } from "@/components/dependent/review-pile/RemoveFromPileDialog";
import { isPileItemReviewed } from "@/lib/engine/mastery-metrics";
import { useRemoveFromReviewPile } from "@/lib/engine/use-review-pile-remove";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/** Never reviewed: no history to lose, so it is removed right away. */
const RemoveNow = ({
  kanji,
  disabled,
}: {
  kanji: string;
  disabled: boolean;
}) => {
  const { remove, action, hasApi } = useRemoveFromReviewPile(kanji);

  return (
    <>
      <TextActionButton
        icon={<Trash2 size={14} />}
        className="text-rose-500"
        busy={action.kind === "busy"}
        disabled={disabled || !hasApi}
        onClick={() => void remove()}
      >
        Remove {kanji} from review pile
      </TextActionButton>
      {action.kind === "error" && (
        <p role="alert" className={cn("text-sm", cnWarningText)}>
          {action.message}
        </p>
      )}
    </>
  );
};

/** Reviewed: a dialog asks first, since removing deletes the history. */
const AskThenRemove = ({
  kanji,
  disabled,
}: {
  kanji: string;
  disabled: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TextActionButton
        icon={<Trash2 size={14} />}
        className="text-rose-500"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        Remove {kanji} from review pile
      </TextActionButton>
      <RemoveFromPileDialog kanji={kanji} open={open} onOpenChange={setOpen} />
    </>
  );
};

/**
 * The low-key red "Remove {kanji} from review pile" action at the bottom of
 * Your progress. It asks first only when there is review history to lose.
 */
export const RemoveFromReviewPile = ({
  item,
  disabled,
}: {
  item: ReviewPileItemView;
  disabled: boolean;
}) => {
  if (isPileItemReviewed(item)) {
    return <AskThenRemove kanji={item.kanji} disabled={disabled} />;
  }
  return <RemoveNow kanji={item.kanji} disabled={disabled} />;
};
