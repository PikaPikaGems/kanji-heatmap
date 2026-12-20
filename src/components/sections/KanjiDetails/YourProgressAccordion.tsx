import { ErrorBoundary } from "@/components/error";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import KanjiProgress from "./KanjiProgress";
import { masteryTitle } from "./section-titles";

/** The kanji's mastery, as the kanji drawer and the game's kanji modal show it. */
export const KanjiMastery = ({ kanji }: { kanji: string }) => (
  <ErrorBoundary details="KanjiProgress in KanjiDetails">
    <KanjiProgress key={kanji} kanji={kanji} />
  </ErrorBoundary>
);

/** Progress lives in the account, so builds without the study engine have none. */
export const YourProgressAccordion = ({ kanji }: { kanji: string }) => {
  const status = useAccountStatus();
  if (isAccountUiHidden(status)) return null;

  return (
    <SimpleAccordion trigger={masteryTitle(kanji)}>
      <KanjiMastery kanji={kanji} />
    </SimpleAccordion>
  );
};
