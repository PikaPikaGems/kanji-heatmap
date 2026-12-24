import { useState } from "react";
import type { RecentFailedOperation } from "engine-contract";
import { Copy, ExternalLink, Trash2 } from "lucide-react";
import { TextActionButton } from "@/components/common/AiActionButtons";
import { DialogActions } from "@/components/common/DialogActions";
import { NoticeAction } from "@/components/common/UserNotice";
import { PracticeButton } from "@/components/ui/practice-button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useSetOpenedParam } from "@/hooks/routing-hooks";
import { closeSyncOperations } from "@/lib/engine/sync-operations-dialog";
import { useEngineApi } from "@/lib/engine/use-engine-query";
import { cn } from "@/lib/utils";
import {
  describeSubject,
  failedOperationCopy,
  operationIcon,
  operationLabel,
  recoverableNoteText,
} from "./operation-info";
import { OperationIcon, OperationKanji } from "./OperationList";
import { cnWarningText } from "@/lib/generic-cn";

type RowStatus =
  | { kind: "idle" }
  | { kind: "confirm-dismiss" }
  | { kind: "busy" };

/** "Copy it first…" in the dismiss warning, and what it says after a click. */
const COPY_NOTICE = {
  inactive: { label: "Copy", after: " it first if you still need it." },
  copied: { label: "Copied", after: " to your clipboard." },
  failed: { label: "Copy failed", after: ". Try again." },
};

const failedDate = (failedAt: number) =>
  new Date(failedAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/** "● Rejected" (the server won't take it) or "● Retrying". */
const StatePill = ({ rejected }: { rejected: boolean }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap">
    <span
      aria-hidden
      className={cn(
        "size-1.5 rounded-full",
        rejected ? "bg-destructive" : "bg-amber-500 animate-pulse"
      )}
    />
    {rejected ? "Rejected" : "Retrying"}
  </span>
);

/**
 * One operation the engine could not upload. A rejected note keeps its text
 * on the record, to copy out. Notes and pile words can open their kanji for
 * the person to save again; nothing is re-queued here.
 */
export const FailedOperationRow = ({
  op,
  onDismissed,
}: {
  op: RecentFailedOperation;
  onDismissed: () => void;
}) => {
  const api = useEngineApi();
  const openKanji = useSetOpenedParam();
  const { copy, status: copyStatus } = useCopyToClipboard(1500);
  const [status, setStatus] = useState<RowStatus>({ kind: "idle" });
  const kanji = op.subject?.kanji;
  const subject = describeSubject(op.subject);
  const text = recoverableNoteText(op);
  const canSaveAgain =
    op.payload?.type === "note-save" || op.payload?.type === "review-pile-add";
  const rejected = op.state === "permanently-rejected";
  // Dismissing a rejected note throws away its only copy.
  const needsConfirm = rejected && op.operationType === "note-save";

  const dismiss = async () => {
    if (!api || status.kind === "busy") return;
    setStatus({ kind: "busy" });
    await api.sync.dismissFailedOperations([op.operationId]);
    onDismissed();
  };

  return (
    <li className="flex flex-col gap-2.5 px-3 py-3">
      <div className="flex items-start gap-3">
        <OperationIcon Icon={operationIcon(op.operationType)} />
        <div className="flex flex-col flex-1 min-w-0 gap-0.5">
          <p className="flex flex-wrap items-center text-sm font-semibold gap-x-2 gap-y-1">
            {operationLabel(op.operationType)}
            <StatePill rejected={rejected} />
          </p>
          <p className={cn("text-sm", cnWarningText)}>
            {failedOperationCopy(op)}
          </p>
          <p className="text-xs text-muted-foreground">
            <time
              className="whitespace-nowrap"
              dateTime={new Date(op.failedAt).toISOString()}
            >
              {failedDate(op.failedAt)}
            </time>
            {subject !== "" && ` · ${subject}`}
          </p>
          {op.diagnosticId !== undefined && (
            <p className="font-mono text-[10px] break-all text-muted-foreground">
              {op.diagnosticId}
            </p>
          )}
        </div>
        {kanji !== undefined && <OperationKanji kanji={kanji} />}
      </div>
      {status.kind === "confirm-dismiss" ? (
        <div
          key={status.kind}
          className="flex flex-col gap-3 pt-1 animate-fade-in-fast"
        >
          <p className={cn("text-sm", cnWarningText)}>
            ⚠️ Dismissing removes this note&apos;s text from this device.
            {text !== null && (
              <>
                {" "}
                {/* Once copied it is no longer a warning: normal text color. */}
                <span
                  className={cn(copyStatus === "copied" && "text-foreground")}
                >
                  <NoticeAction onClick={() => void copy(text)}>
                    {COPY_NOTICE[copyStatus].label}
                  </NoticeAction>
                  {COPY_NOTICE[copyStatus].after}
                </span>
              </>
            )}
          </p>
          <DialogActions>
            <PracticeButton
              variant="ghost"
              onClick={() => setStatus({ kind: "idle" })}
            >
              Cancel
            </PracticeButton>
            <PracticeButton variant="danger" onClick={() => void dismiss()}>
              Dismiss anyway
            </PracticeButton>
          </DialogActions>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-12">
          {text !== null && (
            <TextActionButton
              icon={<Copy aria-hidden size={14} />}
              onClick={(e) => void copy(text, e)}
            >
              {copyStatus === "copied" && "Copied"}
              {copyStatus === "failed" && "Copy failed"}
              {copyStatus === "inactive" && "Copy text"}
            </TextActionButton>
          )}
          {canSaveAgain && kanji !== undefined && (
            <TextActionButton
              icon={<ExternalLink aria-hidden size={14} />}
              onClick={() => {
                openKanji(kanji);
                closeSyncOperations();
              }}
            >
              {op.operationType === "note-save" ? "Open note" : "Open kanji"}
            </TextActionButton>
          )}
          <TextActionButton
            icon={<Trash2 aria-hidden size={14} />}
            busy={status.kind === "busy"}
            busyLabel="Dismissing…"
            disabled={!api}
            onClick={() => {
              if (needsConfirm) {
                setStatus({ kind: "confirm-dismiss" });
                return;
              }
              void dismiss();
            }}
          >
            Dismiss
          </TextActionButton>
        </div>
      )}
    </li>
  );
};
