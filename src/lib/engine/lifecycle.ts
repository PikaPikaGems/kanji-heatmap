import type { AuthStatus, EngineAPI, QuerySnapshot } from "engine-contract";
import {
  AUTH_STATUS_KEY,
  getCachedStore,
  createSyncStatusStore,
  SYNC_STATUS_KEY,
} from "./store-cache";
import { GUEST_OWNER_ID } from "./content-owner";
import { deleteRemovedAccountKeys } from "./removed-account-keys";

/** Pending writes are pushed this long after the last one, so bursts merge. */
const PUSH_DEBOUNCE_MS = 1500;
/** While writes stay pending (offline, failed attempt), retry this often. */
const RETRY_INTERVAL_MS = 60_000;
/**
 * After a failed catchUp(), the automatic retry waits this long, doubling with
 * each failure in a row up to the max; a success resets it.
 */
const CATCH_UP_BASE_DELAY_MS = 30_000;
const CATCH_UP_MAX_DELAY_MS = 30 * 60_000;

/** How long to wait after `failures` failed catch-ups in a row. */
const catchUpDelayMs = (failures: number) =>
  Math.min(CATCH_UP_BASE_DELAY_MS * 2 ** (failures - 1), CATCH_UP_MAX_DELAY_MS);

/** Who is logged in (user id, or the guest); undefined while unknown. */
const ownerIdOf = (snapshot: QuerySnapshot<AuthStatus>) => {
  if (snapshot.status !== "ready" || !snapshot.result.ok) return undefined;
  const status = snapshot.result.value;
  if (status.status === "no_active_session") return GUEST_OWNER_ID;
  if (status.status === "active_session") return status.userId;
  return undefined;
};

const isActive = (snapshot: QuerySnapshot<AuthStatus>) =>
  snapshot.status === "ready" &&
  snapshot.result.ok &&
  snapshot.result.value.status === "active_session";

/**
 * App-lifetime engine housekeeping, set up once when the engine loads. Module
 * level rather than React effects: it never unmounts and no component owns it.
 *
 * - The engine does not push writes by itself, so whenever writes are pending
 *   and sync is idle, request a sync (debounced; requestSync() coalesces).
 * - Restored session at startup → requestSync(). A fresh login runs
 *   catchUp() itself (login dialog), so later sign-ins are not touched here.
 * - Back online / tab visible again → requestSync(); visible also refreshes
 *   the session with me() (host/guide/AUTH.md).
 * - Sync reports catch_up_required → catchUp() (host/guide/SYNC.md);
 *   requestSync() cannot resolve it. A failing catch-up is retried with
 *   exponential backoff (30s, 1m, 2m, … up to 30m), so it doesn't loop.
 *   The backoff resets when sync is healthy again or the device comes back
 *   online; nothing is tried while offline.
 * - Whenever who is logged in settles (startup, login, logout), delete the
 *   saved AI keys of accounts the engine has removed from this device.
 */
export const startEngineLifecycle = (api: EngineAPI) => {
  const auth = getCachedStore(api, AUTH_STATUS_KEY, (a) =>
    a.auth.watchStatus()
  );
  const sync = getCachedStore(api, SYNC_STATUS_KEY, createSyncStatusStore);

  const active = () => isActive(auth.getSnapshot());

  let pushTimer: ReturnType<typeof setTimeout> | undefined;
  const schedulePush = () => {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      if (active() && navigator.onLine) api.sync.requestSync();
    }, PUSH_DEBOUNCE_MS);
  };

  let sawFirstAuthStatus = false;
  auth.subscribe(() => {
    const snapshot = auth.getSnapshot();
    if (sawFirstAuthStatus || snapshot.status === "loading") return;
    sawFirstAuthStatus = true;
    if (isActive(snapshot)) api.sync.requestSync();
  });

  const readOwnerId = () => ownerIdOf(auth.getSnapshot());
  let keysCheckedFor: string | undefined;
  const checkRemovedAccountKeys = () => {
    const ownerId = readOwnerId();
    if (ownerId === undefined || ownerId === keysCheckedFor) return;
    keysCheckedFor = ownerId;
    void deleteRemovedAccountKeys(readOwnerId);
  };
  auth.subscribe(checkRemovedAccountKeys);
  checkRemovedAccountKeys();

  let catchingUp = false;
  let catchUpFailures = 0;
  let nextCatchUpAt = 0;
  const resetCatchUpBackoff = () => {
    catchUpFailures = 0;
    nextCatchUpAt = 0;
  };
  const runCatchUp = async () => {
    catchingUp = true;
    const ok = await api.sync.catchUp().then(
      (result) => result.ok,
      () => false
    );
    catchingUp = false;
    if (ok) {
      resetCatchUpBackoff();
      return;
    }
    catchUpFailures += 1;
    nextCatchUpAt = Date.now() + catchUpDelayMs(catchUpFailures);
  };
  sync.subscribe(() => {
    const snapshot = sync.getSnapshot();
    if (snapshot.status !== "ready" || !snapshot.result.ok) return;
    const status = snapshot.result.value;

    // Idle means the last sync worked (or the account changed), however it
    // was fixed: a later catch_up_required starts the backoff over.
    if (status.state === "idle") resetCatchUpBackoff();
    if (status.state === "idle" && status.pendingOperationsCount > 0) {
      schedulePush();
    }

    const needsCatchUp =
      status.state === "failed" && status.error.code === "catch_up_required";
    const backingOff = Date.now() < nextCatchUpAt;
    // Offline it can only fail, so it is not tried and does not count.
    if (!navigator.onLine) return;
    if (needsCatchUp && !catchingUp && !backingOff) void runCatchUp();
  });

  window.addEventListener("online", () => {
    // Failures while the connection was flaky say nothing about now.
    resetCatchUpBackoff();
    if (active()) api.sync.requestSync();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (!navigator.onLine || !active()) return;
    void api.auth.me();
    api.sync.requestSync();
  });

  setInterval(() => {
    const snapshot = sync.getSnapshot();
    const pending =
      snapshot.status === "ready" &&
      snapshot.result.ok &&
      snapshot.result.value.pendingOperationsCount > 0;
    if (pending && active() && navigator.onLine) api.sync.requestSync();
  }, RETRY_INTERVAL_MS);
};
