import { OTHER_WORDS_VOCAB_PATH } from "@/lib/assets-paths";
import { RankedVocabulary } from "./RankedVocabulary";

/** The words with the kanji that aren't in its Textbook Vocabulary. */
export const OtherWordsVocabulary = ({ kanji }: { kanji: string }) => (
  <RankedVocabulary
    kanji={kanji}
    path={OTHER_WORDS_VOCAB_PATH}
    title="Other Words"
  />
);
