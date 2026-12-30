import { WriteBlockedPopover } from "@/components/dependent/account/WriteBlockedDialog";
import { useState } from "react";
import { Bookmark } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import type { ActionStatus } from "@/components/dependent/account/action-status";
import { copyForCode, UPDATE_BROWSER_COPY } from "@/lib/engine/engine-copy";
import { openLoginDialog } from "@/lib/engine/login-dialog";
import { keepLastReady, snapshotValue } from "@/lib/engine/store-cache";
import { useWriteBlocker } from "@/lib/engine/data-download";
import {
  getWriteBlocker,
  useAccountStatus,
} from "@/lib/engine/use-account-status";
import { useEngineApi, useEngineQuery } from "@/lib/engine/use-engine-query";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

const pillCn = (bookmarked: boolean) =>
  `inline-flex items-center gap-1.5 px-2 py-1 my-1 text-xs font-semibold rounded-full transition-colors whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 ${
    bookmarked
      ? "bg-green-500/15 text-green-500 border border-green-500"
      : "border border-dashed border-foreground/50 text-muted-foreground hover:text-foreground"
  }`;

/**
 * The pill's icon and text: the bookmark is filled in once bookmarked. The ⭐️
 * marks a premium feature; it is not the bookmark's icon.
 */
const BookmarkLabel = ({ bookmarked }: { bookmarked: boolean }) => (
  <>
    <Bookmark
      className={cn("size-3", bookmarked && "fill-current")}
      aria-hidden="true"
    />
    {bookmarked ? "Bookmarked" : "Bookmark ⭐️"}
  </>
);

/**
 * Holds the pill's place, unseen, until it's known whether the kanji is
 * bookmarked: "Bookmark" would blink before "Bookmarked".
 */
const LoadingBookmarkButton = () => (
  <button type="button" className={cn(pillCn(false), "invisible")} disabled>
    <BookmarkLabel bookmarked={false} />
  </button>
);

/** Logged in: reads `bookmarks.watch(kanji)` and toggles with add / remove. */
const ActiveBookmarkButton = ({ kanji }: { kanji: string }) => {
  const api = useEngineApi();
  const snapshot = useEngineQuery(`bookmarks.watch:${kanji}`, (engine) =>
    keepLastReady(engine.bookmarks.watch(kanji), { onlyWhileWatched: true })
  );
  const [action, setAction] = useState<ActionStatus>({ kind: "idle" });

  const current = snapshotValue(snapshot);
  const bookmarked = current === true;
  const blocker = useWriteBlocker();

  const toggle = async () => {
    if (!api || action.kind === "busy") return;
    setAction({ kind: "busy" });
    const result = bookmarked
      ? await api.bookmarks.remove(kanji)
      : await api.bookmarks.add(kanji);
    setAction(
      result.ok
        ? { kind: "idle" }
        : { kind: "error", message: copyForCode(result.error.code) }
    );
  };

  if (snapshot.status === "loading") return <LoadingBookmarkButton />;

  const label = <BookmarkLabel bookmarked={bookmarked} />;
  return (
    <div className="flex flex-col items-end animate-fade-in-fast">
      {blocker ? (
        // Can't save right now: the pill opens the reason instead.
        <WriteBlockedPopover
          blocker={blocker}
          trigger={
            <button type="button" className={pillCn(bookmarked)}>
              {label}
            </button>
          }
        />
      ) : (
        <button
          type="button"
          className={pillCn(bookmarked)}
          disabled={!api || current === undefined || action.kind === "busy"}
          onClick={() => void toggle()}
        >
          {label}
        </button>
      )}
      {action.kind === "error" && (
        <p
          role="alert"
          className={cn("text-xs text-right max-w-48", cnWarningText)}
        >
          {action.message}
        </p>
      )}
    </div>
  );
};

/**
 * Bookmark pill in the kanji drawer. The engine's bookmark is per kanji, which
 * is the anchor word's bookmark too (they are 1:1). The caller hides it in
 * builds without the engine.
 */
export const BookmarkButton = ({ kanji }: { kanji: string }) => {
  const status = useAccountStatus();

  if (status.kind === "active") {
    return <ActiveBookmarkButton key={kanji} kanji={kanji} />;
  }
  if (status.kind === "signed-out") {
    return (
      <button type="button" className={pillCn(false)} onClick={openLoginDialog}>
        <BookmarkLabel bookmarked={false} />
      </button>
    );
  }
  if (status.kind === "unavailable") {
    return (
      <GenericPopover
        trigger={
          <button type="button" className={pillCn(false)}>
            <BookmarkLabel bookmarked={false} />
          </button>
        }
        content={
          <div className="p-3 text-sm max-w-64">{UPDATE_BROWSER_COPY}</div>
        }
      />
    );
  }

  // Still loading, or the account is in an error / recovery state.
  const blocker = getWriteBlocker(status);
  if (blocker && blocker !== "loading") {
    return (
      <WriteBlockedPopover
        blocker={blocker}
        trigger={
          <button type="button" className={pillCn(false)}>
            <BookmarkLabel bookmarked={false} />
          </button>
        }
      />
    );
  }
  return <LoadingBookmarkButton />;
};
