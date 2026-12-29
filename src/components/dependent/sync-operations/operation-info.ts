import type { RecentFailedOperation, SyncOperation } from "engine-contract";
import { CARD_TYPE_LABELS } from "@/lib/engine/card-types";
import {
  copyForCode,
  REVIEW_SETTINGS_REJECTED_COPY,
  ROUND_REJECTED_COPY,
  TOO_LONG_COPY,
} from "@/lib/engine/engine-copy";
import { practiceActivityLabel } from "@/lib/practice/activity";
import {
  Bookmark,
  Gamepad2,
  Keyboard,
  ListMinus,
  ListPlus,
  SlidersHorizontal,
  SquarePen,
  Trophy,
  type LucideIcon,
} from "lucide-react";

type OperationType = SyncOperation["type"];

/** Icon and plain-language name per operation type (design 5.7). */
const OPERATION_INFO: Record<
  OperationType,
  { label: string; Icon: LucideIcon }
> = {
  "note-save": { label: "Note", Icon: SquarePen },
  "bookmark-save": { label: "Bookmark", Icon: Bookmark },
  "review-settings-update": {
    label: "Review settings",
    Icon: SlidersHorizontal,
  },
  "review-pile-add": { label: "Added to review pile", Icon: ListPlus },
  "review-pile-remove": { label: "Removed from review pile", Icon: ListMinus },
  "review-grade": { label: "Review", Icon: Trophy },
  speed_katakana_session_completed: {
    label: "Speed Katakana",
    Icon: Keyboard,
  },
  generic_challenge_completed: { label: "Practice activity", Icon: Gamepad2 },
};

export const operationIcon = (type: OperationType) => OPERATION_INFO[type].Icon;

export const operationLabel = (type: OperationType) =>
  OPERATION_INFO[type].label;

/** Label for a queued operation, with its details where they help. */
export const describeOperation = (op: SyncOperation): string => {
  if (op.type === "bookmark-save") {
    return op.isActive ? "Bookmark added" : "Bookmark removed";
  }
  if (op.type === "review-grade") {
    return `${CARD_TYPE_LABELS[op.cardType]} review: ${op.grade}`;
  }
  if (op.type === "generic_challenge_completed") {
    return practiceActivityLabel(op.activityType) ?? operationLabel(op.type);
  }
  return operationLabel(op.type);
};

/** The kanji a queued operation is about, if it has one. */
export const operationKanji = (op: SyncOperation): string | undefined =>
  "kanji" in op ? op.kanji : undefined;

/** What a failed operation was about: card type and/or activity. */
export const describeSubject = (
  subject: RecentFailedOperation["subject"]
): string => {
  const parts: string[] = [];
  if (subject?.cardType) parts.push(`${subject.cardType} card`);
  if (subject?.activityType)
    parts.push(subject.activityType.replace(/_/g, " "));
  return parts.join(" · ");
};

/**
 * The note text a failed save still holds, for "Copy text". Review pile
 * words have none: a word is quicker to add again than to copy and paste.
 */
export const recoverableNoteText = (
  op: RecentFailedOperation
): string | null =>
  op.payload?.type === "note-save" ? op.payload.content : null;

/**
 * Why a failed operation failed. A sync rejection carries no reason, so
 * `validation_failed` is worded by operation type: a note is only rejected
 * for its length, and a practice round usually because the server doesn't
 * know its activity yet.
 */
export const failedOperationCopy = (op: RecentFailedOperation): string => {
  if (
    op.operationType === "review-settings-update" &&
    op.state === "permanently-rejected" &&
    op.code === "schema_version_mismatch"
  ) {
    return REVIEW_SETTINGS_REJECTED_COPY;
  }
  if (op.code !== "validation_failed") return copyForCode(op.code);
  if (op.operationType === "note-save") return TOO_LONG_COPY;
  if (
    op.operationType === "generic_challenge_completed" ||
    op.operationType === "speed_katakana_session_completed"
  ) {
    return ROUND_REJECTED_COPY;
  }
  return copyForCode(op.code);
};
