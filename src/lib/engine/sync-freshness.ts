import type { EngineAPI } from "engine-contract";
import {
  createSyncStatusStore,
  getCachedStore,
  snapshotValue,
  SYNC_STATUS_KEY,
} from "./store-cache";

/**
 * When this device may last have missed changes from other devices: the app
 * started, the connection came back or the tab was shown again. The engine
 * lifecycle requests a sync at the same moments.
 */
let mayBeBehindSince = Date.now();

export const markMayBeBehind = () => {
  mayBeBehindSince = Date.now();
};

/**
 * Whether this device can have missed changes made on another one: it is
 * offline, or no sync has finished since `markMayBeBehind`. Being online isn't
 * enough: `navigator.onLine` turns true before the catch-up sync is done. Call
 * it on the tap; it isn't reactive.
 */
export const mayBeBehind = (api: EngineAPI): boolean => {
  if (!navigator.onLine) return true;
  const status = snapshotValue(
    getCachedStore(api, SYNC_STATUS_KEY, createSyncStatusStore).getSnapshot()
  );
  return (status?.lastSyncedAt ?? 0) < mayBeBehindSince;
};
