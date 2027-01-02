import { useState, type ReactNode } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { TextActionButton } from "@/components/common/AiActionButtons";
import { DialogActions } from "@/components/common/DialogActions";
import { ErrorTerminal } from "@/components/common/ErrorTerminal";
import { Dialog } from "@/components/ui/dialog";
import { PracticeButton } from "@/components/ui/practice-button";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { getLastOpening } from "@/lib/engine/engine";
import { startLogout } from "@/lib/engine/logout-flow";
import {
  closeRecoveryDialog,
  retryWithReload,
  useRecoveryDialog,
} from "@/lib/engine/recovery-dialog";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { cnWarningText } from "@/lib/generic-cn";

/** Closes this dialog and hands the logout to the full-screen logging-out screen. */
const logOut = (clearLocalData: boolean) => {
  closeRecoveryDialog();
  startLogout({ clearLocalData });
};

const RecoveryDialogContent = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <ScrollableDialogContent
    size="md"
    title={title}
    description="Open, keep or delete the data saved on this device"
    titleClassName="text-left"
  >
    <div
      key={title}
      className="flex flex-col gap-5 px-2 pt-1 text-sm text-left animate-fade-in-fast"
    >
      {children}
    </div>
  </ScrollableDialogContent>
);

const RecoveryLog = ({ diagnosticId }: { diagnosticId: string }) => (
  <div className="flex flex-col gap-2">
    <p className="text-pretty">
      If this keeps happening, copy this and send it to us.
    </p>
    <ErrorTerminal
      filename="recovery.log"
      content={[
        "status: local_cache_recovery_required",
        `diagnosticId: ${diagnosticId}`,
        `tries: ${getLastOpening().tries}`,
        `browser: ${navigator.userAgent}`,
      ].join("\n")}
    />
  </div>
);

const OpeningData = () => (
  <RecoveryDialogContent title="Opening your saved data…">
    <p role="status" className="flex items-center gap-3 pb-3">
      <Loader2 aria-hidden className="size-5 shrink-0 animate-spin" />
      You&apos;ll stay logged in.
    </p>
  </RecoveryDialogContent>
);

const FirstFailure = ({ diagnosticId }: { diagnosticId: string }) => (
  <RecoveryDialogContent title="Couldn't open your saved data">
    <p className="text-pretty">
      {/* A login that failed halfway isn't "still logged in". */}
      {getLastOpening().needsRecovery
        ? "You're still logged in, and we haven't deleted anything."
        : "We haven't deleted anything."}{" "}
      This is often a brief problem with this device&apos;s storage.
    </p>
    <RecoveryLog diagnosticId={diagnosticId} />
    <DialogActions>
      <PracticeButton onClick={retryWithReload}>Try again</PracticeButton>
    </DialogActions>
  </RecoveryDialogContent>
);

type RepeatedFailureStep = "choose" | "confirm-logout" | "confirm-delete";

const RepeatedFailure = ({ diagnosticId }: { diagnosticId: string }) => {
  const [step, setStep] = useState<RepeatedFailureStep>("choose");

  if (step === "confirm-logout") {
    return (
      <RecoveryDialogContent title="Log out?">
        <p className="text-pretty">
          Your saved data stays on this device for a limited time. Log in again
          with the same account to open it and sync your changes.
        </p>
        <DialogActions>
          <PracticeButton variant="ghost" onClick={() => setStep("choose")}>
            Cancel
          </PracticeButton>
          <PracticeButton onClick={() => logOut(false)}>Log out</PracticeButton>
        </DialogActions>
      </RecoveryDialogContent>
    );
  }

  if (step === "confirm-delete") {
    return (
      <RecoveryDialogContent title="Delete and resync?">
        <p className={cnWarningText}>
          ⚠️ Unsynced changes on this device will be lost.
        </p>
        <p className="text-pretty">
          You&apos;ll be logged out. Log in again to download your synced data.
        </p>
        <DialogActions>
          <PracticeButton variant="ghost" onClick={() => setStep("choose")}>
            Cancel
          </PracticeButton>
          <PracticeButton variant="danger" onClick={() => logOut(true)}>
            Delete and resync
          </PracticeButton>
        </DialogActions>
      </RecoveryDialogContent>
    );
  }

  return (
    <RecoveryDialogContent title="Still can't open your saved data">
      <p className="text-pretty">
        Close Kanji Heatmap fully and open it again. If that doesn&apos;t help,
        restart your device. You&apos;re still logged in, and we haven&apos;t
        deleted anything.
      </p>
      <RecoveryLog diagnosticId={diagnosticId} />
      <div>
        <TextActionButton
          icon={<Trash2 aria-hidden className="size-4" />}
          onClick={() => setStep("confirm-delete")}
        >
          Delete and resync
        </TextActionButton>
      </div>
      <DialogActions>
        <PracticeButton
          variant="secondary"
          onClick={() => setStep("confirm-logout")}
        >
          Log out
        </PracticeButton>
        <PracticeButton onClick={retryWithReload}>Try again</PracticeButton>
      </DialogActions>
    </RecoveryDialogContent>
  );
};

/**
 * Local-cache recovery dialog (design 5.3), mounted once in App. Opened with
 * `openRecoveryDialog()` from the sidebar and from the login dialog. "Try
 * again" comes first; logging out and deleting are offered only once that has
 * failed too. It comes back by itself after the reload "Try again" does.
 */
export const RecoveryDialog = () => {
  const { open, retried } = useRecoveryDialog();
  const account = useAccountStatus();

  const isOpening = account.kind === "loading" && retried;
  if (account.kind !== "recovery" && !isOpening) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) closeRecoveryDialog();
      }}
    >
      {isOpening && <OpeningData />}
      {account.kind === "recovery" && !retried && (
        <FirstFailure diagnosticId={account.diagnosticId} />
      )}
      {account.kind === "recovery" && retried && (
        <RepeatedFailure diagnosticId={account.diagnosticId} />
      )}
    </Dialog>
  );
};
