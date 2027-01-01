import { ErrorBoundary } from "@/components/error";
import { ExpandedView } from "@/components/common/ExpandedView";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";
import SimpleAccordion from "@/components/common/SimpleAccordion";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";
import { isAccountUiHidden } from "@/lib/engine/account-ui";
import { useDataDownload } from "@/lib/engine/data-download";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import KanjiProgress from "./KanjiProgress";
import { masteryTitle } from "./section-titles";
import { StartScrolledHere } from "./StartScrolledHere";

/**
 * The kanji's mastery, as the kanji drawer and the game's kanji modal show it.
 * "Expand view" only in the drawer (in the game it would open a modal on top
 * of that one), and only when there is a table to expand.
 */
export const KanjiMastery = ({ kanji }: { kanji: string }) => {
  const isInDrawer = usePopoverActions();
  const status = useAccountStatus();
  const download = useDataDownload();
  const hasTable =
    status.kind === "signed-out" ||
    (status.kind === "active" && download === "ready");

  return (
    <ErrorBoundary details="KanjiProgress in KanjiDetails">
      <KanjiProgress key={kanji} kanji={kanji} />
      {isInDrawer && (
        <ExpandedView
          size="wide"
          title={<KanjiKeywordTitle kanji={kanji} keyword="My Mastery" />}
          description={`Your mastery of ${kanji}`}
          showButton={hasTable}
        >
          <KanjiProgress key={kanji} kanji={kanji} />
        </ExpandedView>
      )}
    </ErrorBoundary>
  );
};

/**
 * Progress lives in the account, so builds without the study engine have none.
 * With `startOpen` it starts open, with `startHere` scrolled to.
 */
export const YourProgressAccordion = ({
  kanji,
  startOpen,
  startHere,
}: {
  kanji: string;
  startOpen: boolean;
  startHere: boolean;
}) => {
  const status = useAccountStatus();
  if (isAccountUiHidden(status)) return null;

  return (
    <StartScrolledHere active={startHere}>
      <SimpleAccordion trigger={masteryTitle(kanji)} defaultOpen={startOpen}>
        <KanjiMastery kanji={kanji} />
      </SimpleAccordion>
    </StartScrolledHere>
  );
};
