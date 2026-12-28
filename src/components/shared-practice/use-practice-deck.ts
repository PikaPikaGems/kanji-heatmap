import { useMemo } from "react";
import {
  useGetKanjiInfoFn,
  useKanjiSearch,
} from "@/kanji-worker/kanji-worker-hooks";
import type { AnchorWordBasics } from "@/lib/kanji/anchor-words";
import {
  useExtraWords,
  useGetAnchorWordsFn,
} from "@/providers/kanji-representative-word-hooks";
import {
  defaultFilterSettings,
  defaultSearchTextSettings,
  defaultSortSettings,
} from "@/lib/settings/search-settings-adapter";
import { useBookmarkedKanji } from "@/lib/engine/use-kanji-sets";
import { SearchSettings } from "@/lib/settings/settings";
import { buildPracticeDeck } from "./build-deck";
import { DeckFilterSettings, PracticeItem } from "./types";

/**
 * Which of each kanji's words a deck drills: the main anchor word, the main
 * word with the secondary one next to it (writing), the secondary word, or the
 * extra words (sample words that are no kanji's anchor word, up to two each).
 */
export type DeckWords = "main" | "main-and-secondary" | "secondary" | "extra";

/**
 * Loads the words and builds the filtered practice deck of each kanji's
 * `deckWords` — the identical data flow every practice InitialScreen used to
 * duplicate. Kanji without such a word are left out.
 */
export const usePracticeDeck = (
  settings: DeckFilterSettings,
  deckWords: DeckWords = "main"
) => {
  const getInfo = useGetKanjiInfoFn();
  const isExtra = deckWords === "extra";
  const getAnchorWords = useGetAnchorWordsFn(!isExtra);
  const extraWords = useExtraWords(isExtra);
  const wordsLoaded = isExtra ? extraWords != null : getAnchorWords != null;
  const bookmarks = useBookmarkedKanji();

  const searchSettings = useMemo<SearchSettings>(
    () => ({
      textSearch: defaultSearchTextSettings,
      filterSettings: {
        ...defaultFilterSettings,
        jlpt: settings.jlpt ?? [],
        jouyouGrade: settings.jouyouGrade ?? [],
      },
      sortSettings: defaultSortSettings,
    }),
    [settings.jlpt, settings.jouyouGrade]
  );
  const filteredKanji = useKanjiSearch(searchSettings);

  const deck: PracticeItem[] = useMemo(() => {
    if (!getInfo || !wordsLoaded || filteredKanji.status !== "success") {
      return [];
    }
    const words: Record<string, AnchorWordBasics | AnchorWordBasics[]> = {};
    const secondaryWords: Record<string, AnchorWordBasics> = {};
    for (const kanji of filteredKanji.data ?? []) {
      if (extraWords) {
        words[kanji] = extraWords[kanji] ?? [];
        continue;
      }
      const anchors = getAnchorWords?.(kanji);
      const word =
        deckWords === "secondary" ? anchors?.secondary : anchors?.main;
      if (word) words[kanji] = word;
      if (deckWords === "main-and-secondary" && anchors?.secondary) {
        secondaryWords[kanji] = anchors.secondary;
      }
    }
    return buildPracticeDeck({
      words,
      secondaryWords,
      includedKanji: new Set(filteredKanji.data),
      bookmarkedKanji:
        bookmarks.status === "absent" ? undefined : bookmarks.kanji,
      getKeyword: (kanji) => getInfo(kanji)?.keyword ?? "...",
      settings,
    });
  }, [
    filteredKanji.data,
    filteredKanji.status,
    getInfo,
    getAnchorWords,
    extraWords,
    wordsLoaded,
    deckWords,
    settings,
    bookmarks.status,
    bookmarks.kanji,
  ]);

  const loading =
    (settings.bookmarkedOnly && bookmarks.status === "loading") ||
    filteredKanji.status === "loading" ||
    filteredKanji.status === "idle" ||
    !wordsLoaded;
  const canStart = !loading && deck.length > 0;

  return { deck, loading, canStart };
};
