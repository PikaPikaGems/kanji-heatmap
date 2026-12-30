import type { ReactNode } from "react";
import { TileToggleContext } from "@/components/sections/KanjiHoverItem/tile-toggle-context";
import { setEditError } from "@/lib/engine/edit-error";
import { copyForCode } from "@/lib/engine/engine-copy";
import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { useTileSave } from "./use-tile-save";

/** Tiles below add or remove their kanji's bookmark per tap, saved right away. */
export const BookmarkToggle = ({ children }: { children: ReactNode }) => {
  const bookmarks = useBookmarkedKanji();
  const { checkCanSave, save } = useTileSave();

  const toggle = (kanji: string, tile: HTMLElement) => {
    if (!checkCanSave()) return;
    // After the blockers: bookmarks also stay loading until the account's data
    // has downloaded, and that has its own dialog.
    if (bookmarks.status === "loading") return;
    if (bookmarks.status !== "ready") {
      return setEditError("Couldn't load your bookmarks.");
    }
    const isRemoving = bookmarks.kanji.has(kanji);
    void save(kanji, tile, {
      hint: isRemoving ? "unbookmarked" : "bookmarked",
      run: async (api) => {
        const result = isRemoving
          ? await api.bookmarks.remove(kanji)
          : await api.bookmarks.add(kanji);
        return result.ok ? null : copyForCode(result.error.code);
      },
    });
  };

  return (
    <TileToggleContext.Provider
      value={{ isOn: (kanji) => bookmarks.kanji.has(kanji), toggle }}
    >
      {children}
    </TileToggleContext.Provider>
  );
};
