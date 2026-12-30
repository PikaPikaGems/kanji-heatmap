import { Trash2 } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { TextActionButton } from "@/components/common/AiActionButtons";
import { SubsectionAccordionItem } from "@/components/common/SubsectionAccordionItem";
import { useFailedRequests } from "@/hooks/use-failed-requests";
import {
  FAILED_REQUEST_GROUPS,
  problemText,
  requestFacts,
} from "@/lib/failed-requests/format";
import {
  clearFailedRequests,
  type FailedRequestEntry,
} from "@/lib/failed-requests/log";
import { cnWarningText } from "@/lib/generic-cn";
import { cn } from "@/lib/utils";

/** "Today, 2:02 PM", or "Dec 29, 9:10 PM". */
const formatTime = (at: number) => {
  const date = new Date(at);
  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  if (date.toDateString() === new Date().toDateString())
    return `Today, ${time}`;
  const day = date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  return `${day}, ${time}`;
};

/** The version is the build's time in ms: its day is enough here. */
const versionDay = (version: string) => {
  const built = new Date(Number(version));
  return Number.isNaN(built.getTime())
    ? version
    : built.toISOString().slice(0, 10);
};

const FailedRequestRow = ({
  entry,
  important,
}: {
  entry: FailedRequestEntry;
  important: boolean;
}) => (
  <li className="flex flex-col gap-1 py-3 border-b-2 border-dashed last:border-b-0">
    <div className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 text-sm font-semibold break-words">
        {entry.name}
        {entry.count > 1 && (
          <span className="ml-2 font-normal text-muted-foreground">
            ×{entry.count}
          </span>
        )}
      </span>
      <time
        className="text-xs shrink-0 text-muted-foreground"
        dateTime={new Date(entry.at).toISOString()}
      >
        {formatTime(entry.at)}
      </time>
    </div>
    <span
      className={cn(
        "text-xs",
        important && entry.problem.kind !== "slow" && cnWarningText
      )}
    >
      {problemText(entry)}
    </span>
    <span className="text-xs break-words text-muted-foreground">
      {requestFacts(entry, versionDay(entry.version))}
    </span>
  </li>
);

/** The latest failed and slow requests on this device, by importance. */
export const FailedRequests = () => {
  const log = useFailedRequests();

  if (FAILED_REQUEST_GROUPS.every(({ id }) => log[id].length === 0))
    return (
      <p className="text-xs text-muted-foreground animate-fade-in-fast">
        No failed requests on this device.
      </p>
    );

  return (
    <>
      <Accordion
        type="multiple"
        defaultValue={log.core.length > 0 ? ["core"] : []}
      >
        {FAILED_REQUEST_GROUPS.map(({ id, title, hint }) => (
          <SubsectionAccordionItem
            key={id}
            value={id}
            title={`${title} (${log[id].length})`}
            hint={hint}
          >
            {log[id].length === 0 ? (
              <p className="py-2 text-xs text-muted-foreground">
                No failed requests.
              </p>
            ) : (
              <ul>
                {log[id].map((entry) => (
                  <FailedRequestRow
                    key={`${entry.name} ${problemText(entry)}`}
                    entry={entry}
                    important={id === "core" || id === "game"}
                  />
                ))}
              </ul>
            )}
          </SubsectionAccordionItem>
        ))}
      </Accordion>
      <div className="pt-3">
        <TextActionButton
          icon={<Trash2 aria-hidden size={14} />}
          onClick={clearFailedRequests}
        >
          Clear all
        </TextActionButton>
      </div>
    </>
  );
};
