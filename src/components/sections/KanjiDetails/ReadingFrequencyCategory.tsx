import { useNetworkState } from "@/hooks/use-network-state";
import { OfflineCard } from "@/components/error/OfflineCard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DefaultErrorFallback, ErrorBoundary } from "@/components/error";
import { ExampleWordPopover } from "@/components/common/ExampleWordPopover";
import { WordFrequencyTags } from "./WordFrequencyTags";
import { ExternalTextLink } from "@/components/common/ExternalTextLink";
import { RomajiBadge } from "@/components/dependent/kana/RomajiBadge";
import { useKanjiReadingDetails } from "@/providers/kanji-reading-category-hooks";
import {
  kandracPaperUrl,
  piyushConverterUrl,
} from "@/lib/freq/freq-source-info";
import {
  frequencyColors,
  frequencyLabels,
  KanjiReadingEntry,
  readingTypeLabels,
} from "@/lib/kanji-section-constants";
import { ExpandedView } from "@/components/common/ExpandedView";
import { KanjiKeywordTitle } from "@/components/common/KanjiKeywordTitle";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";
import { TableSkeleton } from "./TableSkeleton";

const UsageCell = ({ entry }: { entry: KanjiReadingEntry }) => {
  const label = frequencyLabels[entry.frequency];
  if (!label) return <TableCell>-</TableCell>;

  return (
    <TableCell>
      <span className={`text-xs font-bold ${frequencyColors[entry.frequency]}`}>
        {entry.frequency} {label}
      </span>
    </TableCell>
  );
};

const ReadingRow = ({ entry }: { entry: KanjiReadingEntry }) => (
  <TableRow>
    <TableCell className="text-base kanji-font">
      <RomajiBadge kana={entry.reading} />
    </TableCell>
    <UsageCell entry={entry} />
    <TableCell className="text-base kanji-font">
      {entry.example_word == null ? (
        "-"
      ) : (
        <ExampleWordPopover
          word={entry.example_word}
          optionalSection={<WordFrequencyTags word={entry.example_word} />}
        />
      )}
    </TableCell>
    <TableCell>
      <Badge
        variant={entry.type === "KUN" ? "secondary" : "default"}
        className="whitespace-nowrap"
      >
        {readingTypeLabels[entry.type]}
      </Badge>
    </TableCell>
  </TableRow>
);

export const ReadingFrequencyCategory = ({ kanji }: { kanji: string }) => {
  const { status, kanjiReadingData } = useKanjiReadingDetails(kanji);
  const { online } = useNetworkState();

  if (status === "idle" || status === "pending") return <TableSkeleton />;

  if (status === "error" && !online) {
    return (
      <OfflineCard message={`Go online to see the readings of ${kanji}.`} />
    );
  }

  if (status === "error") {
    return (
      <DefaultErrorFallback message="Failed to load reading frequency data." />
    );
  }

  if (!kanjiReadingData?.length) {
    return (
      <DefaultErrorFallback
        message={`There is no reading usefulness data for ${kanji} right now.`}
        showDefaultCta={false}
      />
    );
  }

  return (
    <div className="animate-fade-in" key={kanji}>
      <div className="px-2 mt-4 -mx-2 overflow-x-auto text-left">
        <Table className="w-full min-w-[600px]">
          <TableHeader>
            <TableRow>
              <TableHead className="text-left">Reading</TableHead>
              <TableHead className="text-left">Frequency</TableHead>
              <TableHead className="text-left">Sample Word</TableHead>
              <TableHead className="text-left">Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {kanjiReadingData.map((entry) => (
              <ReadingRow
                key={`${entry.reading}-${entry.example_word}-${entry.frequency}-${entry.type}`}
                entry={entry}
              />
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-2 text-xs text-left">
        <p className="my-4">
          This data comes from Dr. Patrick {`Kandrac's`} research on reading
          frequency in common vocabulary, with minimal modifications.
          <ExternalTextLink text="View full paper." href={kandracPaperUrl} />
          Contributed by
          <ExternalTextLink text="@piyush" href={piyushConverterUrl} />
        </p>
      </div>
    </div>
  );
};

/**
 * Reading Usefulness, as the kanji drawer and the game's kanji modal show it.
 * "Expand view" only once there are readings to show, and only in the drawer:
 * in the game it would open a modal on top of that one.
 */
export const ReadingUsefulness = ({ kanji }: { kanji: string }) => {
  const isInDrawer = usePopoverActions();
  const { kanjiReadingData } = useKanjiReadingDetails(kanji);
  return (
    <ErrorBoundary details="ReadingFrequencyCategory in KanjiDetails">
      <ReadingFrequencyCategory kanji={kanji} />
      {isInDrawer && (
        <ExpandedView
          size="wide"
          title={
            <KanjiKeywordTitle kanji={kanji} keyword="Reading Usefulness" />
          }
          description={`How useful each reading of ${kanji} is`}
          showButton={Boolean(kanjiReadingData?.length)}
        >
          <ReadingFrequencyCategory kanji={kanji} />
        </ExpandedView>
      )}
    </ErrorBoundary>
  );
};
