import { SectionLoading } from "@/components/common/SectionLoading";
import { lazy, Suspense } from "react";
import { ErrorBoundary } from "@/components/error";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { studyNotesTitle } from "./section-titles";

const KanjiStudyNotes = lazy(() => import("./KanjiStudyNotes"));

/** The notes themselves, as the kanji drawer and the game's kanji modal show them. */
export const StudyNotes = ({ kanji }: { kanji: string }) => (
  <ErrorBoundary details="KanjiStudyNotes in KanjiDetails">
    <Suspense fallback={<SectionLoading />}>
      <KanjiStudyNotes key={kanji} kanji={kanji} />
    </Suspense>
  </ErrorBoundary>
);

/** Notes live in the account, so builds without the study engine have none. */
export const StudyNotesAccordion = ({ kanji }: { kanji: string }) => {
  const status = useAccountStatus();
  if (isAccountUiHidden(status)) return null;

  return (
    <SimpleAccordion trigger={studyNotesTitle(kanji)}>
      <StudyNotes kanji={kanji} />
    </SimpleAccordion>
  );
};
