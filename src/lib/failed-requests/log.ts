import { notifyStorage, safeReadJson } from "@/lib/storage";
import { describeRequest, type RequestGroup } from "./describe-request";
import {
  watchFetch,
  type FailedRequest,
  type RequestProblem,
} from "./watch-fetch";

declare const __BUILD_TIMESTAMP__: string;

export const FAILED_REQUESTS_KEY = "kh-failed-requests";

/** One row: every failure of the same thing for the same reason. */
export type FailedRequestEntry = {
  name: string;
  file?: string;
  problem: RequestProblem;
  /** The latest failure; `count` says how many there were. */
  at: number;
  ms: number;
  online: boolean;
  effectiveType?: string;
  version: string;
  count: number;
};

export type FailedRequestLog = Record<RequestGroup, FailedRequestEntry[]>;

/**
 * Rows kept per group, newest first. Separate, so a burst of failed lookups
 * can't push out a core file. Core has 23 files and the games have 16 rows
 * (15 Fill in the Kanji sets and Speed Katakana), so one bad load fits.
 */
const MAX_ROWS: Record<RequestGroup, number> = {
  core: 30,
  game: 20,
  vocabulary: 10,
  other: 10,
};

export const readFailedRequests = (): FailedRequestLog => ({
  core: [],
  game: [],
  vocabulary: [],
  other: [],
  ...safeReadJson<Partial<FailedRequestLog>>(FAILED_REQUESTS_KEY, {}),
});

const write = (log: FailedRequestLog | null) => {
  try {
    if (log == null) localStorage.removeItem(FAILED_REQUESTS_KEY);
    else localStorage.setItem(FAILED_REQUESTS_KEY, JSON.stringify(log));
  } catch (error) {
    console.warn("Couldn't save the failed requests list", error);
  }
  notifyStorage(FAILED_REQUESTS_KEY);
};

export const clearFailedRequests = () => write(null);

const statusOf = (problem: RequestProblem) =>
  problem.kind === "http" ? problem.status : undefined;

const isSameProblem = (a: RequestProblem, b: RequestProblem) =>
  a.kind === b.kind && statusOf(a) === statusOf(b);

/** Takes one off the "stalled" row of a request that has now finished. */
const withoutOneStalled = (rows: FailedRequestEntry[], name: string) =>
  rows
    .map((row) =>
      row.name === name && row.problem.kind === "stalled"
        ? { ...row, count: row.count - 1 }
        : row
    )
    .filter((row) => row.count > 0);

// Leaving or refreshing the page makes some browsers fail every request still
// running. A time and not a flag: the person can also stay on the page.
const LEAVING_MS = 3000;
let leavingAt = -Infinity;

export const logFailedRequest = (failed: FailedRequest) => {
  const { url, problem, wasStalled, ...facts } = failed;
  if (problem.kind === "network" && Date.now() - leavingAt < LEAVING_MS) return;
  const label = describeRequest(url, statusOf(problem));
  if (label == null) return;

  const { group, ...what } = label;
  const log = readFailedRequests();
  const rows = wasStalled
    ? withoutOneStalled(log[group], what.name)
    : log[group];
  const isSameRow = (row: FailedRequestEntry) =>
    row.name === what.name && isSameProblem(row.problem, problem);
  const entry: FailedRequestEntry = {
    ...what,
    ...facts,
    problem,
    version: __BUILD_TIMESTAMP__,
    count: (rows.find(isSameRow)?.count ?? 0) + 1,
  };
  write({
    ...log,
    [group]: [entry, ...rows.filter((row) => !isSameRow(row))].slice(
      0,
      MAX_ROWS[group]
    ),
  });
};

/** Logs the page's own requests. The kanji worker sends its failures here too. */
export const startFailedRequestLog = () => {
  const leaving = () => {
    leavingAt = Date.now();
  };
  window.addEventListener("beforeunload", leaving);
  window.addEventListener("pagehide", leaving);
  watchFetch(logFailedRequest);
};
