import { useJsonFetch } from "@/hooks/use-json";
import { TEXT_BOOK_VOCAB_PATH } from "@/lib/assets-paths";
import {
  TextbookWordEntry,
  toCommonWordEntries,
} from "@/lib/sample-vocabulary";
import { TEXTBOOK_VOCABULARY_SHORTCUTS } from "./pagination-hooks";
import { VocabularySection } from "./VocabularySection";

export const TextbookVocabulary = ({ kanji }: { kanji: string }) => {
  const url = `${TEXT_BOOK_VOCAB_PATH}/${kanji}.json`;
  const { data, status, error } =
    useJsonFetch<Record<string, TextbookWordEntry>>(url);
  const loading = status === "pending" || status === "idle";

  return (
    <VocabularySection
      kanji={kanji}
      title="Textbook Vocabulary"
      words={loading ? null : toCommonWordEntries(data?.[kanji] ?? {})}
      failed={error !== null}
      shortcuts={TEXTBOOK_VOCABULARY_SHORTCUTS}
    />
  );
};
