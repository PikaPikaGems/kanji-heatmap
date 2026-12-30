import { Loader2 } from "lucide-react";
import { DialogActions } from "@/components/common/DialogActions";
import { Dialog } from "@/components/ui/dialog";
import { PracticeButton } from "@/components/ui/practice-button";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { useRemoveFromReviewPile } from "@/lib/engine/use-review-pile-remove";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/** The confirmation inside the dialog; it owns the remove call. */
const ConfirmRemove = ({
  kanji,
  onCancel,
  onRemoved,
}: {
  kanji: string;
  onCancel: () => void;
  onRemoved?: () => void;
}) => {
  const { remove, action, hasApi } = useRemoveFromReviewPile(kanji, onRemoved);
  const busy = action.kind === "busy";

  return (
    <div className="flex flex-col gap-5 px-2 pt-2 text-left">
      <div className="flex flex-col gap-2 text-sm">
        <p>
          This deletes the review history of every card of {kanji}. Adding it
          again later starts them all from scratch, with its current anchor
          words.
        </p>
        <p className="font-bold">You can&apos;t undo this.</p>
      </div>
      {action.kind === "error" && (
        <p role="alert" className={cn("text-sm", cnWarningText)}>
          {action.message}
        </p>
      )}
      <DialogActions>
        <PracticeButton variant="ghost" disabled={busy} onClick={onCancel}>
          Cancel
        </PracticeButton>
        <PracticeButton
          variant="danger"
          disabled={!hasApi || busy}
          onClick={() => void remove()}
        >
          {busy && <Loader2 className="animate-spin" />}
          Remove
        </PracticeButton>
      </DialogActions>
    </div>
  );
};

/**
 * Asks before a reviewed kanji leaves the review pile: removing deletes the
 * history of all its cards (a later add starts them from scratch, with the
 * kanji's current anchor words). Shared by the drawer and /review-pile/edit.
 */
export const RemoveFromPileDialog = ({
  kanji,
  open,
  onOpenChange,
  onRemoved,
}: {
  kanji: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Not needed where the dialog unmounts with the pile item (the drawer). */
  onRemoved?: () => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <ScrollableDialogContent
      size="md"
      title={`Remove ${kanji} from your review pile?`}
      description="Removing deletes the review history of this kanji"
      titleClassName="text-left"
    >
      <ConfirmRemove
        kanji={kanji}
        onCancel={() => onOpenChange(false)}
        onRemoved={onRemoved}
      />
    </ScrollableDialogContent>
  </Dialog>
);
