import { Loader2 } from "lucide-react";
import { DialogActions } from "@/components/common/DialogActions";
import type { ActionStatus } from "@/components/dependent/account/action-status";
import { Dialog } from "@/components/ui/dialog";
import { PracticeButton } from "@/components/ui/practice-button";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import {
  type BehindReason,
  useBehindReason,
} from "@/lib/engine/sync-freshness";
import { useRemoveFromReviewPile } from "@/lib/engine/use-review-pile-remove";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/**
 * What removing deletes. It follows the sync, as it suggests waiting for it:
 * reviews that arrive while the dialog is open show up here.
 */
const RemoveWarning = ({
  kanji,
  isReviewed,
  behind,
}: {
  kanji: string;
  isReviewed: boolean;
  behind: BehindReason | null;
}) => {
  if (isReviewed) {
    return (
      <p>
        This deletes the review history of every card of {kanji}. Adding it
        again later starts them all from scratch, with its current anchor words.
      </p>
    );
  }
  if (behind === "offline") {
    return (
      <p>
        You&apos;re offline. If you reviewed {kanji} on another device, you
        might want to go online first to see those reviews. Removing it now
        deletes them too.
      </p>
    );
  }
  if (behind === "syncing") {
    return (
      <p>
        Still syncing. If you reviewed {kanji} on another device, you might want
        to wait until syncing finishes to see those reviews. Removing it now
        deletes them too.
      </p>
    );
  }
  return <p>Syncing is done. There are no reviews of {kanji} to delete.</p>;
};

const ConfirmRemove = ({
  kanji,
  isReviewed,
  action,
  canRemove,
  onCancel,
  onRemove,
}: {
  kanji: string;
  isReviewed: boolean;
  action: ActionStatus;
  canRemove: boolean;
  onCancel: () => void;
  onRemove: () => void;
}) => {
  const busy = action.kind === "busy";
  const behind = useBehindReason();
  const suggestsWaiting = !isReviewed && behind != null;

  return (
    <div className="flex flex-col gap-5 px-2 pt-2 text-left">
      <div className="flex flex-col gap-2 text-sm">
        <RemoveWarning kanji={kanji} isReviewed={isReviewed} behind={behind} />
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
          disabled={!canRemove || busy}
          onClick={onRemove}
        >
          {busy && <Loader2 className="animate-spin" />}
          {suggestsWaiting ? "Remove anyway" : "Remove"}
        </PracticeButton>
      </DialogActions>
    </div>
  );
};

/**
 * Asks before a kanji leaves the review pile (see `asksBeforeRemoving`):
 * removing deletes the history of all its cards (a later add starts them from
 * scratch, with the kanji's current anchor words). Shared by the drawer and /review-pile/edit.
 * It can't be closed while removing, so an error always has a place to show.
 */
export const RemoveFromPileDialog = ({
  kanji,
  isReviewed,
  open,
  onOpenChange,
  onRemoved,
}: {
  kanji: string;
  /** Has reviews here. If not, it asks because this device may be behind. */
  isReviewed: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Not needed where the dialog unmounts with the pile item (the drawer). */
  onRemoved?: () => void;
}) => {
  const { remove, reset, action, api } = useRemoveFromReviewPile(
    kanji,
    onRemoved
  );

  const close = () => {
    if (action.kind === "busy") return;
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
    >
      <ScrollableDialogContent
        size="md"
        title={`Remove ${kanji} from your review pile?`}
        description="Removing deletes the review history of this kanji"
        titleClassName="text-left"
      >
        <ConfirmRemove
          kanji={kanji}
          isReviewed={isReviewed}
          action={action}
          canRemove={api != null}
          onCancel={close}
          onRemove={() => void remove()}
        />
      </ScrollableDialogContent>
    </Dialog>
  );
};
