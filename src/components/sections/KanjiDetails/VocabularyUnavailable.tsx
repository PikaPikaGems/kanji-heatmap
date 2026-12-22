import { DefaultErrorFallback } from "@/components/error";
import { OfflineCard } from "@/components/error/OfflineCard";
import { isNotFoundError } from "@/hooks/use-json";
import { useNetworkState } from "@/hooks/use-network-state";

/**
 * What the sample and textbook sections show instead of their words: the
 * offline card, the app's error screen when loading failed, or "no entries".
 */
export const VocabularyUnavailable = ({
  kanji,
  error,
}: {
  kanji: string;
  /** Why loading failed; null when it loaded but holds no words. */
  error: Error | null;
}) => {
  const { online } = useNetworkState();

  // Offline, a failed fetch says nothing about whether entries exist.
  if (error && !online) {
    return <OfflineCard message={`Go online to see the words for ${kanji}.`} />;
  }

  // A kanji without words has no file, so a 404 is "no entries", not an error.
  if (error && !isNotFoundError(error)) {
    return (
      <div role="alert">
        <DefaultErrorFallback />
      </div>
    );
  }

  return (
    <div className="w-full p-4 text-base text-center">{`There are no entries for ${kanji} right now.`}</div>
  );
};
