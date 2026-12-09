import { useJsonFetch } from "@/hooks/use-json";
import { useNetworkState } from "@/hooks/use-network-state";
import { OfflineCard } from "@/components/error/OfflineCard";
import { TEXT_BOOK_VOCAB_PATH } from "@/lib/assets-paths";
import {
  TextbookWordEntry,
  toCommonWordEntries,
} from "@/lib/sample-vocabulary";
import { PaginatedVocabulary } from "./PaginatedVocabulary";
import { TableSkeleton } from "./TableSkeleton";

export const TextbookVocabulary = ({ kanji }: { kanji: string }) => {
  const url = `${TEXT_BOOK_VOCAB_PATH}/${kanji}.json`;
  const { data, status, error } =
    useJsonFetch<Record<string, TextbookWordEntry>>(url);
  const { online } = useNetworkState();

  if (status === "pending" || status === "idle") {
    return <TableSkeleton />;
  }

  // Offline, a failed fetch says nothing about whether entries exist.
  if ((status === "error" || error) && !online) {
    return <OfflineCard message={`Go online to see the words for ${kanji}.`} />;
  }

  if (
    status === "error" ||
    error ||
    !data ||
    Object.keys(data?.[kanji] ?? {}).length === 0
  ) {
    return (
      <div className="w-full p-4 text-base text-center">{`There are no entries for ${kanji} right now.`}</div>
    );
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
