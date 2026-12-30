/** A request with no complete answer after this long counts as stalled. */
export const STALLED_AFTER_MS = 15_000;

export type RequestProblem =
  | { kind: "http"; status: number }
  | { kind: "network" }
  | { kind: "invalid-json" }
  /** No complete answer after STALLED_AFTER_MS; it may still arrive. */
  | { kind: "stalled" }
  /** It did arrive in full, after STALLED_AFTER_MS. */
  | { kind: "slow" };

export type FailedRequest = {
  url: string;
  problem: RequestProblem;
  /** The same request was already reported as "stalled": replace that. */
  wasStalled: boolean;
  at: number;
  ms: number;
  online: boolean;
  /** Not every browser tells (Safari and Firefox don't). */
  effectiveType?: string;
};

/** AI answers and big model files are allowed to take long. */
const canStall = (url: string) =>
  /^[^?]*\.(json|svg|md)(\?|$)|\/api\//i.test(url);

const isAbort = (error: unknown, signal?: AbortSignal | null) =>
  signal?.aborted === true ||
  (error instanceof DOMException && error.name === "AbortError");

const urlOf = (input: RequestInfo | URL) =>
  input instanceof Request ? input.url : String(input);

const BODY_READERS = ["json", "text", "blob", "arrayBuffer"] as const;

/**
 * Wraps this thread's `fetch` to report failed and slow requests. What the
 * caller gets back (the response, or the error) is unchanged. The page and the
 * kanji worker each have their own `fetch`, so each calls this once.
 */
export const watchFetch = (report: (failed: FailedRequest) => void) => {
  const originalFetch = globalThis.fetch;
  // Tests run without one.
  if (typeof originalFetch !== "function") return;

  globalThis.fetch = async (input, init) => {
    const url = urlOf(input);
    const signal =
      init?.signal ?? (input instanceof Request ? input.signal : null);
    const startedAt = performance.now();
    const elapsed = () => Math.round(performance.now() - startedAt);
    let stalled = false;

    const send = (problem: RequestProblem) =>
      report({
        url,
        problem,
        wasStalled: stalled,
        at: Date.now(),
        ms: elapsed(),
        online: navigator.onLine,
        effectiveType: (
          navigator as { connection?: { effectiveType?: string } }
        ).connection?.effectiveType,
      });

    /** Reports `work` when it fails, or isn't done in time. */
    const watch = async <T>(work: Promise<T>): Promise<T> => {
      const timer =
        canStall(url) && !stalled
          ? setTimeout(
              () => {
                send({ kind: "stalled" });
                stalled = true;
              },
              Math.max(0, STALLED_AFTER_MS - elapsed())
            )
          : undefined;
      try {
        return await work;
      } catch (error) {
        if (!isAbort(error, signal)) {
          const invalid = error instanceof SyntaxError;
          send({ kind: invalid ? "invalid-json" : "network" });
        }
        throw error;
      } finally {
        clearTimeout(timer);
      }
    };

    const response = await watch(originalFetch(input, init));
    if (!response.ok) {
      send({ kind: "http", status: response.status });
      return response;
    }

    // The headers can arrive while the body still fails, stalls or turns out
    // not to be JSON, so reading the body is watched too.
    for (const name of BODY_READERS) {
      if (typeof response[name] !== "function") continue;
      const read = response[name].bind(response) as () => Promise<unknown>;
      Object.defineProperty(response, name, {
        configurable: true,
        value: async () => {
          const body = await watch(read());
          if (stalled) send({ kind: "slow" });
          return body;
        },
      });
    }
    return response;
  };
};
