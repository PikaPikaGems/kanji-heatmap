import { SAMPLE_VOCAB_PATH } from "@/lib/assets-paths";
import { RankedVocabulary } from "./RankedVocabulary";

/** The words that start with the kanji. No section shows it now. */
export const SampleVocabulary = ({ kanji }: { kanji: string }) => (
  <RankedVocabulary
    kanji={kanji}
    path={SAMPLE_VOCAB_PATH}
    title="Sample Vocabulary"
  />
);
