import { useJsonFetch } from "@/hooks/use-json";
import { PrimaryDataSources } from "@/components/common/PrimaryDataSources";
import { sampleVocabSourceLinks } from "@/lib/external-links";
import { CommonWordEntry } from "@/lib/sample-vocabulary";
import { VocabularySection } from "./VocabularySection";

/** A kanji's page of frequency-ranked words: `<path>/<kanji>.json`. */
export const RankedVocabulary = ({
  kanji,
  path,
  title,
}: {
  kanji: string;
  path: string;
  /** The "Expand view" modal's title, after the kanji. */
  title: string;
}) => {
  const url = `${path}/${kanji}.json`;
  const { data, status, error } = useJsonFetch<CommonWordEntry[]>(url);
  const loading = status === "pending" || status === "idle";

  return (
    <VocabularySection
      kanji={kanji}
      title={title}
      words={loading ? null : (data ?? [])}
      failed={error !== null}
      shortcuts={{
        prev: { key: "a", shiftKey: true, label: "Shift + A" },
        next: { key: "d", shiftKey: true, label: "Shift + D" },
      }}
      footer={<PrimaryDataSources links={sampleVocabSourceLinks} />}
    />
  );
};
