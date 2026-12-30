import type { EngineAPI, SyncStatus } from "engine-contract";
import { useNetworkState } from "@/hooks/use-network-state";
import {
  createSyncStatusStore,
  getCachedStore,
  snapshotValue,
  SYNC_STATUS_KEY,
} from "./store-cache";
import { useSyncStatus } from "./sync-queries";

/**
 * When this device may last have missed changes from other devices: the app
 * started, the connection came back or the tab was shown again. The engine
 * lifecycle requests a sync at the same moments.
 */
let mayBeBehindSince = Date.now();

export const markMayBeBehind = () => {
  mayBeBehindSince = Date.now();
};

/** No sync has finished since `markMayBeBehind`. */
const isSyncDue = (status: SyncStatus | undefined) =>
  (status?.lastSyncedAt ?? 0) < mayBeBehindSince;

/**
 * Whether this device can have missed changes made on another one: it is
 * offline, or no sync has finished since `markMayBeBehind`. Being online isn't
 * enough: `navigator.onLine` turns true before the catch-up sync is done. Call
 * it on the tap; it isn't reactive.
 */
export const mayBeBehind = (api: EngineAPI): boolean => {
  if (!navigator.onLine) return true;
  return isSyncDue(
    snapshotValue(
      getCachedStore(api, SYNC_STATUS_KEY, createSyncStatusStore).getSnapshot()
    )
  );
};

export type BehindReason = "offline" | "syncing";

/** Why `mayBeBehind` holds, live: null once a sync has finished. */
export const useBehindReason = (): BehindReason | null => {
  const { online } = useNetworkState();
  const status = useSyncStatus();
  if (!online) return "offline";
  return isSyncDue(status) ? "syncing" : null;
};
