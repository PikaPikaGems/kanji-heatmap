import { useStorageValue } from "@/hooks/use-storage-value";
import {
  FAILED_REQUESTS_KEY,
  readFailedRequests,
} from "@/lib/failed-requests/log";

/** The failed network requests saved on this device, live. */
export const useFailedRequests = () =>
  useStorageValue(
    readFailedRequests,
    (key) => key === null || key === FAILED_REQUESTS_KEY
  );
