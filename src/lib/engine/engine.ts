import { useSyncExternalStore } from "react";
import type { EngineAPI } from "engine-contract";
import type { StudyEngineMockControls } from "kh-study-engine/mock";
import { startEngineLifecycle } from "./lifecycle";
import { needsRecoveryNow, openEngine, type OpenedEngine } from "./open-engine";
import { finishRecovery } from "./recovery-dialog";

/**
 * Why the engine can't run here:
 * - "not-included": this build has no engine (KH_STUDY_ENGINE_ENTRY unset;
 *   see vite.config.ts).
 * - "insecure-context" / "no-web-locks" / "no-indexeddb": the browser can't run
 *   it (host/guide/AUTH.md capability gate).
 * - "failed": the engine module threw while loading (a bug, not the browser).
 */
export type EngineUnavailableReason =
  | "not-included"
  | "insecure-context"
  | "no-web-locks"
  | "no-indexeddb"
  | "failed";

export type EngineState =
  | { status: "loading" }
  | { status: "unavailable"; reason: EngineUnavailableReason }
  | {
      status: "ready";
      api: EngineAPI;
      /** Present only when running against the in-memory mock backend. */
      mockControls: StudyEngineMockControls | null;
    };

const API_BASE_URL = import.meta.env.VITE_ENGINE_API_BASE_URL;

let state: EngineState = { status: "loading" };
const listeners = new Set<() => void>();
let started = false;

const setState = (next: EngineState) => {
  state = next;
  for (const listener of listeners) listener();
};

const browserBlocker = (): EngineUnavailableReason | null => {
  if (!window.isSecureContext) return "insecure-context";
  if (typeof navigator.locks?.request !== "function") return "no-web-locks";
  return null;
};

type EngineSource = {
  /** A new engine on the same saved data; null when IndexedDB is missing. */
  create: () => EngineAPI | null;
  mockControls: StudyEngineMockControls | null;
};

const loadEngineSource = async (): Promise<EngineSource> => {
  if (API_BASE_URL) {
    const { createEngine } = await import("kh-study-engine");
    // The engine builds request URLs with `new URL()` and no base, so a
    // same-origin path like "/api/kanjiheatmap/v1" must be made absolute.
    const apiBaseUrl = new URL(API_BASE_URL, window.location.origin).toString();
    return {
      create: () => {
        const engine = createEngine({ apiBaseUrl });
        return engine.type === "available" ? engine.engine : null;
      },
      mockControls: null,
    };
  }

  const mock = await import("kh-study-engine/mock");
  const backend = mock.createMockBackend();
  // The mock reports premium as lapsed by default, which blocks every write.
  backend.controls.setEntitlementActive(true);
  return {
    create: () => {
      const engine = mock.createEngineWithDependencies({
        syncTransport: backend.syncTransport,
        authTransport: backend.authTransport,
        clock: { now: () => new Date() },
        timeZoneProvider: {
          current: () => Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      });
      return engine.type === "available" ? engine.engine : null;
    },
    mockControls: backend.controls,
  };
};

/** How the last opening of the saved data went, for the recovery dialog. */
let lastOpening: Pick<OpenedEngine, "tries" | "needsRecovery"> = {
  tries: 0,
  needsRecovery: false,
};
export const getLastOpening = () => lastOpening;

let stopLifecycle = () => {};

const publishEngine = (
  { api, tries, needsRecovery }: OpenedEngine,
  mockControls: StudyEngineMockControls | null
) => {
  lastOpening = { tries, needsRecovery };
  stopLifecycle();
  stopLifecycle = startEngineLifecycle(api);
  setState({ status: "ready", api, mockControls });
  if (!needsRecovery) finishRecovery();
};

/**
 * Back in the app while the saved data couldn't be opened: try again. The
 * engine is replaced only when that works, so a failed try changes nothing.
 */
const retryWhenVisible = (source: EngineSource) => {
  let retrying = false;
  const retry = async () => {
    if (retrying || document.visibilityState !== "visible") return;
    if (state.status !== "ready" || !needsRecoveryNow(state.api)) return;
    const previous = state.api;
    retrying = true;
    try {
      const opened = await openEngine(source.create);
      // Someone may have logged out from the dialog in the meantime.
      const stillNeeded = needsRecoveryNow(previous);
      if (opened && !opened.needsRecovery && stillNeeded) {
        publishEngine(opened, source.mockControls);
      }
    } catch (error) {
      console.warn("Couldn't reopen the saved data", error);
    }
    retrying = false;
  };
  document.addEventListener("visibilitychange", () => void retry());
};

const loadEngine = async () => {
  if (!__STUDY_ENGINE_INCLUDED__) {
    setState({ status: "unavailable", reason: "not-included" });
    return;
  }

  const blocker = browserBlocker();
  if (blocker) {
    setState({ status: "unavailable", reason: blocker });
    return;
  }

  const source = await loadEngineSource();
  const opened = await openEngine(source.create);
  if (!opened) {
    setState({ status: "unavailable", reason: "no-indexeddb" });
    return;
  }
  publishEngine(opened, source.mockControls);
  retryWhenVisible(source);
};

/** Starts loading the engine. Called once from main.tsx. */
export const startEngine = () => {
  if (started) return;
  started = true;
  loadEngine().catch((error: unknown) => {
    console.error("Study engine failed to load", error);
    setState({ status: "unavailable", reason: "failed" });
  });
};

export const subscribeEngineState = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getEngineState = () => state;

export const useEngineState = () =>
  useSyncExternalStore(subscribeEngineState, getEngineState);
