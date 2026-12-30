import { useAiExplainUsage } from "@/hooks/use-ai-explain";
import { useAiStorageUsage } from "@/hooks/use-ai-storage-usage";
import { useAiVoiceState } from "@/hooks/use-ai-voice";
import { useFailedRequests } from "@/hooks/use-failed-requests";
import { formatFailedRequestsForClipboard } from "@/lib/failed-requests/format";
import {
  formatAiUsageForClipboard,
  formatCaptureTimestamp,
  formatDebugInfoForClipboard,
  formatStorageForClipboard,
  useDebugInfo,
} from "@/hooks/use-debug-info";

/**
 * Everything App & Device Info shows (app and device, storage, failed
 * network requests) and the same as
 * one plain-text report to copy and send us. The
 * report also carries this month's AI usage (shown in AI Study Tools). The one source
 * for the modal, the account avatar's quick copy and the unsaved-answers
 * report.
 */
export const useDebugReport = () => {
  const info = useDebugInfo();
  const storage = useAiStorageUsage();
  const voice = useAiVoiceState();
  const aiUsage = useAiExplainUsage();

  const failedRequests = useFailedRequests();

  const text = [
    formatDebugInfoForClipboard(info),
    ...formatStorageForClipboard(storage, voice),
    ...formatAiUsageForClipboard(aiUsage),
    ...formatFailedRequestsForClipboard(failedRequests, formatCaptureTimestamp),
  ].join("\n");

  return { info, storage, voice, text };
};
