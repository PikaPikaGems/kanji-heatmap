import { DefaultErrorFallback } from "@/components/error";
import { OfflineCard } from "@/components/error/OfflineCard";
import { useNetworkState } from "@/hooks/use-network-state";

/**
 * What the textbook and other words sections show instead of their words: the
 * offline card, or "no entries" in the app's error screen (without its say hi
 * / report / refresh row: a kanji having no words isn't a bug).
 */
export const VocabularyUnavailable = ({
  kanji,
  failed,
}: {
  kanji: string;
  /** Loading failed, rather than loading a file without words. */
  failed: boolean;
}) => {
  const { online } = useNetworkState();

  // Offline, a failed fetch says nothing about whether entries exist.
  if (failed && !online) {
    return <OfflineCard message={`Go online to see the words for ${kanji}.`} />;
  }

  return (
    <DefaultErrorFallback
      message={`There are no entries for ${kanji} right now.`}
      showDefaultCta={false}
    />
  );
};
