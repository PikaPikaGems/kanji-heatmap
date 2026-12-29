import { useEffect, useMemo, useState } from "react";

export type KeyShortcut = { key: string; shiftKey?: boolean; label: string };

export type PaginationShortcuts = { prev: KeyShortcut; next: KeyShortcut };

export const TEXTBOOK_VOCABULARY_SHORTCUTS: PaginationShortcuts = {
  prev: { key: "a", label: "a" },
  next: { key: "d", label: "d" },
};

export const OTHER_WORDS_SHORTCUTS: PaginationShortcuts = {
  prev: { key: "a", shiftKey: true, label: "Shift + A" },
  next: { key: "d", shiftKey: true, label: "Shift + D" },
};

export const useKeyboardPagination = (
  shortcuts: PaginationShortcuts | undefined,
  onPrev: () => void,
  onNext: () => void,
  page: number,
  totalPages: number
) => {
  // Effect needed: window keydown subscription. Not built on the shared
  // useKeyboardListener because it matches on e.code + shiftKey combos,
  // which that hook's event.key map can't express.
  useEffect(() => {
    if (!shortcuts) return;
    const handler = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      const { prev, next } = shortcuts;
      const code = e.code;
      const matchesPrev =
        code === `Key${prev.key.toUpperCase()}` &&
        !!e.shiftKey === !!prev.shiftKey;
      const matchesNext =
        code === `Key${next.key.toUpperCase()}` &&
        !!e.shiftKey === !!next.shiftKey;
      if (matchesPrev && page > 1) {
        e.preventDefault();
        onPrev();
      }
      if (matchesNext && page < totalPages) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcuts, onPrev, onNext, page, totalPages]);
};

/** Pages through one list; another `listKey` starts back at its first page. */
export const usePagination = (
  listKey: string,
  totalItems: number,
  itemsPerPage: number = 5
) => {
  const [current, setCurrent] = useState({ listKey, page: 1 });
  const page = current.listKey === listKey ? current.page : 1;

  const state = useMemo(() => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const start = (page - 1) * itemsPerPage;
    const end = page * itemsPerPage;
    return {
      page,
      totalPages,
      onPrev: () => setCurrent({ listKey, page: page - 1 }),
      onNext: () => setCurrent({ listKey, page: page + 1 }),
      start,
      end,
    };
  }, [listKey, page, totalItems, itemsPerPage]);

  return state;
};

export type PaginationState = ReturnType<typeof usePagination>;
