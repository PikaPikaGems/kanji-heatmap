import { useJsonFetch } from "@/hooks/use-json";
import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import { sampleVocabSourceLinks } from "@/lib/external-links";
import { CommonWordEntry } from "@/lib/sample-vocabulary";
import { PaginatedVocabulary } from "./PaginatedVocabulary";
import { TableSkeleton } from "./TableSkeleton";
import { VocabularyUnavailable } from "./VocabularyUnavailable";

/** A kanji's page of frequency-ranked words: `<path>/<kanji>.json`. */
export const RankedVocabulary = ({
  kanji,
  path,
}: {
  kanji: string;
  path: string;
}) => {
  const url = `${path}/${kanji}.json`;
  const { data, status, error } = useJsonFetch<CommonWordEntry[]>(url);

  if (status === "pending" || status === "idle") {
    return <TableSkeleton />;
  }

  if (error || !data || data.length === 0) {
    return <VocabularyUnavailable kanji={kanji} failed={error !== null} />;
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
