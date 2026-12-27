import type { ReactNode } from "react";
import { ExpandedView } from "@/components/common/ExpandedView";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";
import type { CommonWordEntry } from "@/lib/sample-vocabulary";
import { PaginatedVocabulary } from "./PaginatedVocabulary";
import {
  type PaginationShortcuts,
  useKeyboardPagination,
  usePagination,
} from "./pagination-hooks";
import { TableSkeleton } from "./TableSkeleton";
import { VocabularyUnavailable } from "./VocabularyUnavailable";

/**
 * A kanji's words, page by page, with "Expand view" that shows the same page
 * in a modal (not inside the game's kanji info modal, where it would open a
 * modal on top of that one). The page and its keys live here, once for both.
 */
export const VocabularySection = ({
  kanji,
  title,
  words,
  failed,
  shortcuts,
  footer,
}: {
  kanji: string;
  /** The modal's title, after the kanji. */
  title: string;
  /** Null while loading. */
  words: CommonWordEntry[] | null;
  /** Loading failed, rather than loading a file without words. */
  failed: boolean;
  shortcuts: PaginationShortcuts;
  footer?: ReactNode;
}) => {
  const isInDrawer = usePopoverActions();
  const count = words?.length ?? 0;
  const pagination = usePagination(kanji, count);
  const { onPrev, onNext, page, totalPages } = pagination;
  useKeyboardPagination(shortcuts, onPrev, onNext, page, totalPages);

  const renderWords = () => {
    if (words == null) return <TableSkeleton />;
    if (count === 0) {
      return <VocabularyUnavailable kanji={kanji} failed={failed} />;
    }
    return (
      <>
        <PaginatedVocabulary
          data={words}
          pagination={pagination}
          shortcuts={shortcuts}
        />
        {footer}
      </>
    );
  };

  return (
    <div>
      {renderWords()}
      {isInDrawer && (
        <ExpandedView
          size="wide"
          title={<KanjiKeywordTitle kanji={kanji} keyword={title} />}
          description={`${title} with ${kanji}`}
          showButton={count > 0}
        >
          {renderWords()}
        </ExpandedView>
      )}
    </div>
  );
};
