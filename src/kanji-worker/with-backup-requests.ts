/** Start another request when none has answered for this long. */
const BACKUP_AFTER_MS = 10_000;
const MAX_REQUESTS = 3;
/** Give up on all of them this long after the last one started. */
const GIVE_UP_AFTER_MS = 40_000;

/**
 * For a download that may hang: when there is no answer in time, asks again
 * next to the first request and takes whichever arrives first. The first one
 * isn't cancelled, since on a slow connection it may still be arriving. A
 * failure (as opposed to no answer) is passed on at once.
 */
export const withBackupRequests = <T>(
  request: (options: { isBackup: boolean }) => Promise<T>
): Promise<T> =>
  new Promise((resolve, reject) => {
    let started = 0;
    let running = 0;
    let timer: ReturnType<typeof setTimeout>;

    const start = () => {
      request({ isBackup: started > 0 }).then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (error: unknown) => {
          running--;
          if (running > 0) return;
          clearTimeout(timer);
          reject(error);
        }
      );
      started++;
      running++;
      timer =
        started < MAX_REQUESTS
          ? setTimeout(start, BACKUP_AFTER_MS)
          : setTimeout(
              () => reject(new Error(`No answer from ${started} requests`)),
              GIVE_UP_AFTER_MS
            );
    };
    start();
  });
