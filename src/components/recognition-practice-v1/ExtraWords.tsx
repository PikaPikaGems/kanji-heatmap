import { extraWordsPageMeta } from "@/lib/pages/practice-pages";
import { ReadingPracticeGame } from "./RecognitionPracticeV1";

/** /extra-words: the sample words that are no kanji's anchor word. */
const ExtraWords = () => (
  <ReadingPracticeGame
    page={extraWordsPageMeta}
    deckWords="extra"
    activityType="extra_words_practice"
  />
);

export default ExtraWords;
