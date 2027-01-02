import { useSyncExternalStore } from "react";

/**
 * State of the app-wide local-cache recovery dialog (design 5.3). Opened from
 * the sidebar when the account status is `recovery` and from the login dialog
 * on `local_cache_unreadable`; mounted once in App, like the login dialog.
 */
type RecoveryDialogState = {
  open: boolean;
  /** "Try again" was used, so this page load is the new try. */
  retried: boolean;
};

const CLOSED: RecoveryDialogState = { open: false, retried: false };

/** Set by "Try again" so the dialog comes back after the reload. */
const RETRY_KEY = "kh-recovery-retry";

const takeRetryFlag = () => {
  try {
    const retried = sessionStorage.getItem(RETRY_KEY) !== null;
    sessionStorage.removeItem(RETRY_KEY);
    return retried;
  } catch {
    return false;
  }
};

const retriedAtLoad = takeRetryFlag();
let state: RecoveryDialogState = retriedAtLoad
  ? { open: true, retried: true }
  : CLOSED;
const listeners = new Set<() => void>();

const setState = (next: RecoveryDialogState) => {
  if (state.open === next.open && state.retried === next.retried) return;
  state = next;
  for (const listener of listeners) listener();
};

export const openRecoveryDialog = () => setState({ ...state, open: true });
export const closeRecoveryDialog = () => setState({ ...state, open: false });

/** The saved data opened: nothing left to recover. */
export const finishRecovery = () => setState(CLOSED);

/**
 * "Try again": reloads, because a lost iOS storage connection often comes back
 * only with a new page. The person stays logged in.
 */
export const retryWithReload = () => {
  try {
    sessionStorage.setItem(RETRY_KEY, "1");
  } catch (error) {
    // The reload still tries again; only the dialog won't come back by itself.
    console.warn("Couldn't remember the recovery retry", error);
  }
  window.location.reload();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useRecoveryDialog = () =>
  useSyncExternalStore(subscribe, () => state);
