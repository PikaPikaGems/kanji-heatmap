import { SectionLoading } from "@/components/common/SectionLoading";
import { lazy, Suspense } from "react";
import { ErrorBoundary } from "@/components/error";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { studyNotesTitle } from "./section-titles";
import { StartScrolledHere } from "./StartScrolledHere";

const KanjiStudyNotes = lazy(() => import("./KanjiStudyNotes"));

/** The notes themselves, as the kanji drawer and the game's kanji modal show them. */
export const StudyNotes = ({
  kanji,
  startInView = false,
}: {
  kanji: string;
  startInView?: boolean;
}) => (
  <ErrorBoundary details="KanjiStudyNotes in KanjiDetails">
    <Suspense fallback={<SectionLoading />}>
      <KanjiStudyNotes key={kanji} kanji={kanji} startInView={startInView} />
    </Suspense>
  </ErrorBoundary>
);

/**
 * Notes live in the account, so builds without the study engine have none.
 * With `startInView` it starts open, in View Mode, with `startHere` scrolled to.
 */
export const StudyNotesAccordion = ({
  kanji,
  startInView,
  startHere,
}: {
  kanji: string;
  startInView: boolean;
  startHere: boolean;
}) => {
  const status = useAccountStatus();
  if (isAccountUiHidden(status)) return null;

  return (
    <StartScrolledHere active={startHere}>
      <SimpleAccordion
        trigger={studyNotesTitle(kanji)}
        defaultOpen={startInView}
      >
        <StudyNotes kanji={kanji} startInView={startInView} />
      </SimpleAccordion>
    </StartScrolledHere>
  );
};
