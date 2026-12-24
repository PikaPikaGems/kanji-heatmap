import { DefaultErrorFallback } from "@/components/error/DefaultErrorFallback";
import { PracticeButton } from "@/components/ui/practice-button";

/** The review pile couldn't be read, with a retry when one can help. */
export const PileFailedMessage = ({
  retry,
}: {
  retry: (() => void) | null;
}) => (
  <DefaultErrorFallback
    message="Couldn't load your progress."
    actions={
      retry && (
        <PracticeButton variant="secondary" onClick={retry}>
          Try again
        </PracticeButton>
      )
    }
  />
);
