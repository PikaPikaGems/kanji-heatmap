import { BugIconErrorBoundary } from "@/components/error";
import { JishoBtn } from "./JishoBtn";
import { JotobaBtn } from "./JotobaBtn";
import { KanjiApiBtn } from "./KanjiApiBtn";

/**
 * The Jotoba, KanjiAPI and Jisho lookup buttons for a word, each behind its
 * own error boundary so one failing lookup can't take the others down.
 */
export const DictionaryButtons = ({ word }: { word: string }) => (
  <>
    <BugIconErrorBoundary>
      <JotobaBtn word={word} />
    </BugIconErrorBoundary>
    <BugIconErrorBoundary>
      <KanjiApiBtn word={word} />
    </BugIconErrorBoundary>
    <BugIconErrorBoundary>
      <JishoBtn word={word} />
    </BugIconErrorBoundary>
  </>
);
