import { useJsonFetch } from "@/hooks/use-json";
import { useNetworkState } from "@/hooks/use-network-state";
import { OfflineCard } from "@/components/error/OfflineCard";
import { SAMPLE_VOCAB_PATH } from "@/lib/assets-paths";
import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import { sampleVocabSourceLinks } from "@/lib/external-links";
import { CommonWordEntry } from "@/lib/sample-vocabulary";
import { PaginatedVocabulary } from "./PaginatedVocabulary";
import { TableSkeleton } from "./TableSkeleton";

export const SampleVocabulary = ({ kanji }: { kanji: string }) => {
  const url = `${SAMPLE_VOCAB_PATH}/${kanji}.json`;
  const { data, status, error } = useJsonFetch<CommonWordEntry[]>(url);
  const { online } = useNetworkState();

  if (status === "pending" || status === "idle") {
    return <TableSkeleton />;
  }

  // Offline, a failed fetch says nothing about whether entries exist.
  if ((status === "error" || error) && !online) {
    return <OfflineCard message={`Go online to see the words for ${kanji}.`} />;
  }

  if (status === "error" || error || !data || data.length === 0) {
    return (
      <div className="w-full p-4 text-base text-center">{`There are no entries for ${kanji} right now.`}</div>
    );
  }

  return (
    <div>
      <PaginatedVocabulary
        data={data}
        shortcuts={{
          prev: { key: "a", shiftKey: true, label: "Shift + A" },
          next: { key: "d", shiftKey: true, label: "Shift + D" },
        }}
      />
      <PrimaryDataSources links={sampleVocabSourceLinks} />
    </div>
  );
};
