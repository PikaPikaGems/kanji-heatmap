import { useDataDownload } from "@/lib/engine/data-download";
import { useSteadyAccountStatus } from "@/lib/engine/use-account-status";

/**
 * Whether the dashboard has an account to read from.
 *
 * - `loading`: not known yet (the app just started).
 * - `live`: logged in, with its data on this device. It stays so while the
 *   engine checks the account again around a sync.
 * - `none`: otherwise. The panels draw their empty state.
 */
export type DashboardAccount = "loading" | "live" | "none";

export const useDashboardAccount = (): DashboardAccount => {
  const account = useSteadyAccountStatus();
  const download = useDataDownload();
  if (account.kind === "loading") return "loading";
  return account.kind === "active" && download === "ready" ? "live" : "none";
};

/**
 * A dashboard panel's data. Logged in, it is the engine's value (undefined
 * until that read is ready, or if it failed). With no account to read from
 * (logged out, old browser, recovery, or its data not downloaded yet) it is
 * `empty`, so the panel draws its initial state instead of a log in prompt or
 * an endless skeleton. While the account itself loads it is undefined: zeros
 * there would look like lost progress until the real numbers replace them.
 */
export const useLiveOrEmpty = <T>(
  live: T | null | undefined,
  empty: T
): T | undefined => {
  const account = useDashboardAccount();
  if (account === "none") return empty;
  return account === "live" ? (live ?? undefined) : undefined;
};
