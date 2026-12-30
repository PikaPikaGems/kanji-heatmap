import type { FailedRequestEntry, FailedRequestLog } from "./log";
import type { RequestGroup } from "./describe-request";
import { STALLED_AFTER_MS } from "./watch-fetch";

export const FAILED_REQUEST_GROUPS: {
  id: RequestGroup;
  title: string;
  hint: string;
}[] = [
  {
    id: "core",
    title: "Core App Data",
    hint: "Kanji and word files the whole app needs",
  },
  {
    id: "game",
    title: "Game Data",
    hint: "Fill in the Kanji and Speed Katakana",
  },
  {
    id: "vocabulary",
    title: "Vocabulary",
    hint: "Word lists in a kanji's details",
  },
  {
    id: "other",
    title: "Everything Else",
    hint: "Lookups, handwriting, AI, stroke order",
  },
];

const seconds = (ms: number) =>
  ms < 10_000 ? (ms / 1000).toFixed(1) : String(Math.round(ms / 1000));

export const problemText = ({ problem, ms, online }: FailedRequestEntry) => {
  if (problem.kind === "slow") return `Loaded, but slowly (${seconds(ms)} s)`;
  if (problem.kind === "stalled")
    return `No answer yet after ${seconds(STALLED_AFTER_MS)} s`;
  if (problem.kind === "invalid-json") return "The file was not valid JSON";
  if (problem.kind === "network")
    return online ? "Connection failed" : "No connection";
  if (problem.status === 404) return "Not found (404)";
  if (problem.status === 429) return "Too many requests (429)";
  if (problem.status >= 500) return `Server error (${problem.status})`;
  return `Request refused (${problem.status})`;
};

/** "kanji_words.json · Online · 4g · 0.4 s", ending in the app version. */
export const requestFacts = (entry: FailedRequestEntry, version: string) => {
  const { kind } = entry.problem;
  // "slow" and "stalled" already say how long it took, and an instant failure
  // (e.g. offline) has nothing to say.
  const showTime = kind !== "slow" && kind !== "stalled" && entry.ms >= 100;
  return [
    entry.file,
    entry.online ? "Online" : "Offline",
    entry.online ? entry.effectiveType : undefined,
    showTime ? `${seconds(entry.ms)} s` : undefined,
    `v${version}`,
  ]
    .filter(Boolean)
    .join(" · ");
};

export const formatFailedRequestsForClipboard = (
  log: FailedRequestLog,
  formatTime: (at: Date) => string
) => [
  "",
  "Failed network requests",
  ...FAILED_REQUEST_GROUPS.flatMap(({ id, title }) => [
    `${title}: ${log[id].length === 0 ? "none" : log[id].length}`,
    ...log[id].map(
      (entry) =>
        `- ${formatTime(new Date(entry.at))} · ${entry.name}${entry.count > 1 ? ` ×${entry.count}` : ""} · ${problemText(entry)} · ${requestFacts(entry, entry.version)}`
    ),
  ]),
];
