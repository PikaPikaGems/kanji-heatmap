import { useJsonFetch } from "@/hooks/use-json";
import { TEXT_BOOK_VOCAB_PATH } from "@/lib/assets-paths";
import {
  TextbookWordEntry,
  toCommonWordEntries,
} from "@/lib/sample-vocabulary";
import { PaginatedVocabulary } from "./PaginatedVocabulary";
import { TableSkeleton } from "./TableSkeleton";
import { VocabularyUnavailable } from "./VocabularyUnavailable";

export const TextbookVocabulary = ({ kanji }: { kanji: string }) => {
  const url = `${TEXT_BOOK_VOCAB_PATH}/${kanji}.json`;
  const { data, status, error } =
    useJsonFetch<Record<string, TextbookWordEntry>>(url);

  if (status === "pending" || status === "idle") {
    return <TableSkeleton />;
  }

  if (error || !data || Object.keys(data[kanji] ?? {}).length === 0) {
    return <VocabularyUnavailable kanji={kanji} failed={error !== null} />;
  }

  const commonWordData = toCommonWordEntries(data[kanji]);

  return (
    <div>
      <PaginatedVocabulary
        data={commonWordData}
        shortcuts={{
          prev: { key: "a", label: "a" },
          next: { key: "d", label: "d" },
        }}
      />
    </div>
  );
};
