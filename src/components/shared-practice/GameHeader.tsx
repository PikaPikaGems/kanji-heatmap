import { useState } from "react";
import { DialogActions } from "@/components/common/DialogActions";
import { Dialog } from "@/components/ui/dialog";
import { PracticeButton } from "@/components/ui/practice-button";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { EndSession } from "./EndSessionButton";

/** 0-based place of the current item, and how many the round has. */
export type GamePosition = { index: number; total: number };

/**
 * What leaving mid-round costs, for the leave dialog's line:
 * - "not-saved": finishing records the round and nothing saves a place in
 *   it (Fill in the Kanji, Speed Katakana). Told to logged-in players only.
 * - "continue-later": the run's place is kept, so Continue picks up at the
 *   start of this round (Reading and Writing Practice).
 * - "none": nothing is lost (mastery saves each grade as it goes, a retry
 *   or short round isn't recorded).
 */
export type LeaveNote = "not-saved" | "continue-later" | "none";

/** The leave dialog's line, if leaving costs something worth saying. */
const leaveLine = (note: LeaveNote, loggedIn: boolean) => {
  if (note === "continue-later") {
    return "You can continue later from the start of this round.";
  }
  if (note === "not-saved" && loggedIn)
    return "Your session will not be saved.";
  return null;
};

/** "Are you sure you want to leave?" before leaving a game mid-round. */
const LeaveDialog = ({
  open,
  line,
  onCancel,
  onLeave,
}: {
  open: boolean;
  line: string | null;
  onCancel: () => void;
  onLeave: () => void;
}) => (
  <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
    <ScrollableDialogContent
      size="md"
      title="Are you sure you want to leave?"
      description={line ?? undefined}
      titleClassName="text-left"
    >
      <div className="flex flex-col gap-5 px-2 pt-2 text-left">
        {line && <p className="text-sm">{line}</p>}
        <DialogActions>
          <PracticeButton variant="ghost" onClick={onCancel}>
            Cancel
          </PracticeButton>
          <PracticeButton variant="danger" onClick={onLeave}>
            Leave
          </PracticeButton>
        </DialogActions>
      </div>
    </ScrollableDialogContent>
  </Dialog>
);

/**
 * The top row of every game while a round is in progress: the back button on
 * the left (it, and Escape, ask before leaving) and "3 / 25" on the right.
 * `leaveNote`: what the leave dialog says leaving costs. `escapeEnabled`: false while something else
 * on screen owns Escape (an answer drawer).
 */
export const GameHeader = ({
  position,
  leaveNote,
  escapeEnabled = true,
  onLeave,
}: {
  position: GamePosition;
  leaveNote: LeaveNote;
  escapeEnabled?: boolean;
  onLeave: () => void;
}) => {
  const [confirming, setConfirming] = useState(false);
  const account = useAccountStatus();
  const line = leaveLine(leaveNote, account.kind === "active");

  return (
    <>
      <EndSession
        onClick={() => setConfirming(true)}
        escapeEnabled={escapeEnabled && !confirming}
      />
      <p className="absolute z-10 flex items-center h-10 text-xs font-bold top-1 right-3 tabular-nums">
        {Math.min(position.index + 1, position.total)}
        {/* The leading space lives in the span: a flex row drops a bare one. */}
        <span className="font-medium whitespace-pre text-muted-foreground">
          {` / ${position.total}`}
        </span>
      </p>
      <LeaveDialog
        open={confirming}
        line={line}
        onCancel={() => setConfirming(false)}
        onLeave={onLeave}
      />
    </>
  );
};
