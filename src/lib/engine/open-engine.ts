import type { AuthStatus, EngineAPI, QuerySnapshot } from "engine-contract";
import { AUTH_STATUS_KEY, getCachedStore } from "./store-cache";

/**
 * Waits before each new try when the saved account's data can't be opened.
 * iOS sometimes loses its storage for a moment, e.g. after the app was in the
 * background, and the same data opens fine shortly after.
 */
const RETRY_DELAYS_MS = [500, 1000, 2000];

export type OpenedEngine = {
  api: EngineAPI;
  /** How often we tried to open the saved data, the first time included. */
  tries: number;
  /** The saved data still can't be opened after the last try. */
  needsRecovery: boolean;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const authStatusStore = (api: EngineAPI) =>
  getCachedStore(api, AUTH_STATUS_KEY, (a) => a.auth.watchStatus());

/** The first auth status after the engine has tried to restore the account. */
const settledAuthStatus = (api: EngineAPI) => {
  const store = authStatusStore(api);
  return new Promise<QuerySnapshot<AuthStatus>>((resolve) => {
    let unsubscribe = () => {};
    const check = () => {
      const snapshot = store.getSnapshot();
      if (snapshot.status === "loading") return;
      unsubscribe();
      resolve(snapshot);
    };
    unsubscribe = store.subscribe(check);
    check();
  });
};

const isRecovery = (snapshot: QuerySnapshot<AuthStatus>) =>
  snapshot.status === "ready" &&
  snapshot.result.ok &&
  snapshot.result.value.status === "local_cache_recovery_required";

/** Read at call time; lifecycle.ts keeps the auth store current. */
export const needsRecoveryNow = (api: EngineAPI) =>
  isRecovery(authStatusStore(api).getSnapshot());

/**
 * Creates an engine and waits until it has opened the saved account. An engine
 * tries that only once, when it is created, so each new try is a new engine.
 * Nothing is logged out or deleted.
 */
export const openEngine = async (
  create: () => EngineAPI | null
): Promise<OpenedEngine | null> => {
  let tries = 0;
  for (;;) {
    const api = create();
    if (!api) return null;
    tries += 1;
    const needsRecovery = isRecovery(await settledAuthStatus(api));
    if (!needsRecovery || tries > RETRY_DELAYS_MS.length) {
      return { api, tries, needsRecovery };
    }
    await wait(RETRY_DELAYS_MS[tries - 1]);
  }
};
