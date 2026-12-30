import { DebugInfoTrigger } from "@/components/common/DebugInfo";
import { AiStudyToolsTrigger } from "@/components/dependent/site-wide/ai-tools/AiStudyToolsDialog";
import { KeyboardShortcutsTrigger } from "@/components/dependent/site-wide/KeyboardShortcutsDialog";
import { SettingsModalTrigger } from "@/components/dependent/site-wide/SettingsModal";
import { FsrsSettingsItem } from "./FsrsSettingsItem";

/** Dialogs the sidebar's tools open; it closes for them, then returns. */
export type AccountTool =
  | "settings"
  | "fsrs"
  | "ai-tools"
  | "debug-info"
  | "shortcuts";

/**
 * The sidebar's icon tools, in order. `BottomBar` shows the same tools in the
 * same order, so change both together.
 */
export const AccountTools = ({
  showFsrs = false,
  onAction,
}: {
  /** Only with an account card: FSRS settings belong to it. */
  showFsrs?: boolean;
  onAction: (tool: AccountTool) => void;
}) => (
  <>
    <SettingsModalTrigger
      title="User Preferences"
      onClick={() => onAction("settings")}
    />
    {showFsrs && <FsrsSettingsItem onClick={() => onAction("fsrs")} />}
    <AiStudyToolsTrigger onClick={() => onAction("ai-tools")} />
    <DebugInfoTrigger onClick={() => onAction("debug-info")} />
    <KeyboardShortcutsTrigger onClick={() => onAction("shortcuts")} />
  </>
);
