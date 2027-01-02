import type { EngineQuerySnapshot } from "@/lib/engine/use-engine-query";

/**
 * True when an engine read failed or came back as an error result. Being
 * logged out isn't a failure: the account status tells that, and may only
 * catch up a moment after the read does.
 */
export const isQueryFailed = (snapshot: EngineQuerySnapshot<unknown>) =>
  (snapshot.status === "failed" &&
    snapshot.diagnosticId !== "no_active_session") ||
  (snapshot.status === "ready" && !snapshot.result.ok);
