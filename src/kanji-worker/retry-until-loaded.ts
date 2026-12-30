/** Waits between tries. After the last one, only the events below retry. */
const RETRY_DELAYS_MS = [1_000, 3_000, 10_000];

/**
 * Calls `load` until it works: again after each delay above, then whenever the
 * connection returns or the person comes back to the tab. Returns a function
 * that stops it.
 */
export const retryUntilLoaded = <T>({
  load,
  onLoaded,
  onFailed,
}: {
  load: () => Promise<T>;
  onLoaded: (value: T) => void;
  onFailed: (error: unknown) => void;
}) => {
  let status: "loading" | "waiting" | "stopped" = "loading";
  let failures = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const stop = () => {
    status = "stopped";
    clearTimeout(timer);
    window.removeEventListener("online", retryNow);
    document.removeEventListener("visibilitychange", retryNow);
  };

  const attempt = () => {
    status = "loading";
    load().then(
      (value) => {
        if (status === "stopped") return;
        stop();
        onLoaded(value);
      },
      (error: unknown) => {
        if (status === "stopped") return;
        status = "waiting";
        onFailed(error);
        const delay = RETRY_DELAYS_MS[failures++];
        if (delay != null) timer = setTimeout(attempt, delay);
      }
    );
  };

  function retryNow() {
    if (status !== "waiting" || document.visibilityState === "hidden") return;
    clearTimeout(timer);
    failures = 0;
    attempt();
  }

  window.addEventListener("online", retryNow);
  document.addEventListener("visibilitychange", retryNow);
  attempt();
  return stop;
};
