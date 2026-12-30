import { useState } from "react";
import type { ReviewPileItemView } from "engine-contract";
import { Trash2 } from "lucide-react";
import { TextActionButton } from "@/components/common/AiActionButtons";
import { RemoveFromPileDialog } from "@/components/dependent/review-pile/RemoveFromPileDialog";
import { isPileItemReviewed } from "@/lib/engine/mastery-metrics";
import {
  asksBeforeRemoving,
  useRemoveFromReviewPile,
} from "@/lib/engine/use-review-pile-remove";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/**
 * The low-key red "Remove {kanji} from review pile" action at the bottom of
 * Your progress. It asks first only when there can be reviews to lose.
 */
export const RemoveFromReviewPile = ({
  item,
  disabled,
}: {
  item: ReviewPileItemView;
  disabled: boolean;
}) => {
  const { kanji } = item;
  const [isAsking, setIsAsking] = useState(false);
  // For removing right away; the dialog has its own.
  const { remove, reset, action, api } = useRemoveFromReviewPile(kanji);

  const onClick = () => {
    if (!api) return;
    if (!asksBeforeRemoving(api, item)) return void remove();
    reset();
    setIsAsking(true);
  };

  return (
    <>
      <TextActionButton
        icon={<Trash2 size={14} />}
        className="text-rose-500"
        busy={action.kind === "busy"}
        disabled={disabled || !api}
        onClick={onClick}
      >
        Remove {kanji} from review pile
      </TextActionButton>
      {action.kind === "error" && (
        <p role="alert" className={cn("text-sm", cnWarningText)}>
          {action.message}
        </p>
      )}
      <RemoveFromPileDialog
        kanji={kanji}
        isReviewed={isPileItemReviewed(item)}
        open={isAsking}
        onOpenChange={setIsAsking}
      />
    </>
  );
};
