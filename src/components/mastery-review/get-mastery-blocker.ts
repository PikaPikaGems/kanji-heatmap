import { copyForWriteBlocker } from "@/lib/engine/engine-copy";
import {
  getWriteBlocker,
  type AccountStatus,
} from "@/lib/engine/use-account-status";

/** Why a round can't start for this account, or null when it can. */
export const getMasteryBlocker = (
  status: Extract<AccountStatus, { kind: "active" }>
): string | null => {
  // Settings saves can be blocked while beginReview still has compatible settings.
  const blocker = getWriteBlocker(status);
  return blocker ? copyForWriteBlocker(blocker) : null;
};
