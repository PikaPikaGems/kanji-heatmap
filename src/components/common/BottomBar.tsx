import { ReactNode } from "react";
import { LinksOutItems } from "@/components/common/LinksOutItems";
import { PikaPikaLinks } from "@/components/common/PikaPikaLinks";
import { DotIcon } from "@/components/icons";
import { DebugInfo } from "@/components/common/DebugInfo";
import { RefreshPageBtn } from "@/components/common/RefreshPageBtn";
import { NetworkStatusBadge } from "@/components/common/NetworkStatusBadge";
import { SettingsModal } from "@/components/dependent/site-wide/SettingsModal";
import { AiStudyToolsTrigger } from "@/components/dependent/site-wide/ai-tools/AiStudyToolsDialog";
import { KeyboardShortcutsTrigger } from "@/components/dependent/site-wide/KeyboardShortcutsDialog";
import { FsrsSettingsItem } from "@/components/dependent/account/FsrsSettingsItem";
import { openAiStudyTools } from "@/lib/ai-explain/ai-tools-dialog";
import { openFsrsSettings } from "@/lib/engine/fsrs-settings-dialog";
import { useAccountStatus } from "@/lib/engine/use-account-status";
import { openKeyboardShortcuts } from "@/lib/keyboard-shortcuts-dialog";
import { cn } from "@/lib/utils";

/**
 * A page's footer, one line each:
 * 1. Tools, in the same order as the sidebar's `AccountTools` (User
 *    Preferences, FSRS settings, AI Study Tools, App & Device Info, Keyboard
 *    Shortcuts), then Refresh.
 * 2. The contact icons and the Online / Offline badge.
 * 3. `optionsNode`, a page's own display options.
 * 4. A dotted line, then Ririkku and `footerNode`.
 */
export const BottomBar = ({
  kanji,
  optionsNode,
  footerNode,
  justify = "start",
}: {
  /** The open kanji, in the kanji drawer: the shortcuts dialog acts on it. */
  kanji?: string;
  optionsNode?: ReactNode;
  footerNode?: ReactNode;
  justify?: "start" | "center";
}) => {
  // FSRS settings show where the sidebar shows them: with an account card.
  const accountKind = useAccountStatus().kind;
  const showFsrs = accountKind === "signed-out" || accountKind === "active";
  const rowCn = cn(
    "flex flex-wrap items-center gap-x-1 gap-y-2 w-full",
    justify === "center" && "justify-center"
  );

  return (
    <div className="flex flex-col w-full gap-3 mt-4 mb-12">
      <div className={rowCn}>
        <SettingsModal />
        {showFsrs && <FsrsSettingsItem onClick={openFsrsSettings} />}
        <AiStudyToolsTrigger onClick={() => openAiStudyTools()} />
        <DebugInfo />
        <KeyboardShortcutsTrigger
          onClick={() => openKeyboardShortcuts(kanji)}
        />
        <DotIcon className="w-2 m-0" />
        <RefreshPageBtn />
      </div>
      <div className={rowCn}>
        <LinksOutItems />
        <span className="ml-1.5">
          <NetworkStatusBadge />
        </span>
      </div>
      {optionsNode}
      <div
        className={cn(
          "flex flex-col gap-3 pt-4 mt-1 border-t border-dashed",
          justify === "center" ? "items-center" : "items-start"
        )}
      >
        <div className="w-fit">
          <PikaPikaLinks />
        </div>
        {footerNode}
      </div>
    </div>
  );
};
