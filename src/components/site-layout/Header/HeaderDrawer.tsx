import { useState } from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { Link } from "@/components/dependent/routing";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { docPages } from "@/components/items/nav-items";
import { cumUseGraphPageMeta } from "@/lib/pages/nav-links";
import { dueNavHrefs } from "@/lib/pages/mode-nav-links";
import { useHeaderNavSections } from "./use-header-nav-sections";
import { type DueCounts, useDueCount } from "@/lib/engine/use-due-count";
import { LinksOutItems } from "@/components/common/LinksOutItems";
import { CollapsibleNavLinkSections } from "@/components/common/CollapsibleNavLinkSections";
import { cnTextLink } from "@/lib/generic-cn";
import { HeaderTitle } from "./HeaderTitle";
import { ModeToggle } from "@/components/dependent/site-wide/ModeToggle";
import { PikaPikaLinks } from "@/components/common/PikaPikaLinks";
import { DebugInfoModal, DebugInfoTrigger } from "../../common/DebugInfo";
import { RefreshPageBtn } from "@/components/common/RefreshPageBtn";
import {
  SettingsModal,
  SettingsModalTrigger,
} from "@/components/dependent/site-wide/SettingsModal";
import {
  InstallAppEntry,
  InstallAppModal,
} from "@/components/common/InstallAppModal";
import {
  type AccountDialog,
  AccountSection,
} from "@/components/dependent/account/AccountSection";
import { openLoginDialog, useLoginDialog } from "@/lib/engine/login-dialog";
import {
  openFsrsSettings,
  useFsrsSettingsOpen,
} from "@/lib/engine/fsrs-settings-dialog";
import {
  openAiStudyTools,
  useAiStudyToolsDialog,
} from "@/lib/ai-explain/ai-tools-dialog";
import {
  openKeyboardShortcuts,
  useKeyboardShortcutsDialog,
} from "@/lib/keyboard-shortcuts-dialog";
import { KeyboardShortcutsTrigger } from "@/components/dependent/site-wide/KeyboardShortcutsDialog";
import { AiStudyToolsTrigger } from "@/components/dependent/site-wide/ai-tools/AiStudyToolsDialog";
import { useRecoveryDialogOpen } from "@/lib/engine/recovery-dialog";
import {
  hasNoAccounts,
  useAccountStatus,
} from "@/lib/engine/use-account-status";
import { NetworkStatusBadge } from "@/components/common/NetworkStatusBadge";
import { MockBackendPanel } from "@/components/dependent/account/MockBackendPanel";
import { CumUseGraphModal } from "@/components/screens/CumUseScreen/CumUseGraphModal";

const infoLinks = [
  { href: docPages.about.href, title: docPages.about.title },
  { href: docPages.credit.href, title: docPages.credit.title },
  { href: docPages.terms.href, title: docPages.terms.title },
  { href: docPages.privacy.href, title: docPages.privacy.title },
];

const InfoLink = ({ href, title }: { href: string; title: string }) => (
  <DrawerPrimitive.Close asChild>
    <Link
      href={href}
      onPointerDown={(e) => e.stopPropagation()}
      className={`${cnTextLink} whitespace-nowrap text-xs`}
    >
      {title}
    </Link>
  </DrawerPrimitive.Close>
);

/**
 * What the sidebar has open: itself, or one of the dialogs it closes for and
 * returns to when that dialog closes. "login", "fsrs", "ai-tools" and
 * "shortcuts" are app-wide dialogs with their own open state (see
 * `isSidebarShown`).
 */
type OpenedModal =
  | "none"
  | "sidebar"
  | "install-guide"
  | "settings"
  | "cum-use-graph"
  | "debug-info"
  | AccountDialog;

const HeaderDrawerContent = ({
  due,
  onAction,
}: {
  due: DueCounts | null;
  onAction: (modal: OpenedModal) => void;
}) => {
  const navSections = useHeaderNavSections();
  const noAccounts = hasNoAccounts(useAccountStatus());
  const tools = (
    <>
      <DebugInfoTrigger onClick={() => onAction("debug-info")} />
      <SettingsModalTrigger
        title="User Preferences"
        onClick={() => onAction("settings")}
      />
    </>
  );

  return (
    <div className="flex flex-col h-full p-4 overflow-y-auto">
      <div className="flex flex-col gap-2 mb-4">
        <div className="flex justify-between z-1000">
          <div
            onClick={() => onAction("none")}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <HeaderTitle />
          </div>
          <div
            className="flex items-center gap-1.5"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <RefreshPageBtn />
            <ModeToggle />
          </div>
        </div>
        <AccountSection tools={tools} onAction={onAction} />
        <CollapsibleNavLinkSections
          sections={navSections}
          dotHrefs={dueNavHrefs(due)}
          listClassName="flex flex-col gap-2"
          onItemPointerDown={(e) => e.stopPropagation()}
          wrapItem={(link, item) => {
            // The graph opens in its modal over the current page, as it did
            // from its old text link, instead of navigating away.
            if (item.href === cumUseGraphPageMeta.href) {
              return (
                <div
                  onClickCapture={(e) => {
                    e.preventDefault();
                    onAction("cum-use-graph");
                  }}
                >
                  {link}
                </div>
              );
            }
            return (
              <DrawerPrimitive.Close asChild>{link}</DrawerPrimitive.Close>
            );
          }}
        />
      </div>

      {/* Dotted line: these links are apart from the menu sections above. */}
      <div className="flex flex-wrap justify-center w-full gap-2 pt-5 border-t-2 border-dotted">
        {infoLinks.map((item) => (
          <InfoLink key={item.href} href={item.href} title={item.title} />
        ))}

        <div className="mt-4">
          <div className="flex justify-center space-x-1">
            <LinksOutItems />
          </div>
        </div>

        <div className="w-full pt-4">
          <PikaPikaLinks />
        </div>
      </div>

      <div className="flex flex-col items-center w-full gap-2 pt-2 mt-6 mb-12 border-t border-dashed">
        {/* Without accounts there is no account card to hold these tools. */}
        {noAccounts && (
          <div
            className="flex items-center justify-center gap-3 pt-3 pb-1"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-1.5">
              {tools}
              <AiStudyToolsTrigger onClick={() => onAction("ai-tools")} />
              <KeyboardShortcutsTrigger onClick={() => onAction("shortcuts")} />
            </div>
            <NetworkStatusBadge />
          </div>
        )}
        <InstallAppEntry onOpenGuide={() => onAction("install-guide")} />
        <MockBackendPanel />
      </div>
    </div>
  );
};

const HeaderDrawer = ({
  initiallyOpen = false,
}: {
  initiallyOpen?: boolean;
}) => {
  const [openedModal, setOpenedModal] = useState<OpenedModal>(
    initiallyOpen ? "sidebar" : "none"
  );
  const due = useDueCount();
  // The login, FSRS, AI Study Tools and shortcuts dialogs are app-wide: the
  // sidebar comes back once they (and the recovery dialog the login can hand
  // over to) have all closed.
  const loginOpen = useLoginDialog().open;
  const fsrsOpen = useFsrsSettingsOpen();
  const recoveryOpen = useRecoveryDialogOpen();
  const aiToolsOpen = useAiStudyToolsDialog().open;
  const shortcutsOpen = useKeyboardShortcutsDialog().open;
  const appDialogOpen =
    loginOpen || fsrsOpen || recoveryOpen || aiToolsOpen || shortcutsOpen;
  const isSidebarShown =
    openedModal === "sidebar" ||
    ((openedModal === "login" ||
      openedModal === "fsrs" ||
      openedModal === "ai-tools" ||
      openedModal === "shortcuts") &&
      !appDialogOpen);

  const onAction = (modal: OpenedModal) => {
    if (modal === "login") openLoginDialog();
    if (modal === "fsrs") openFsrsSettings();
    if (modal === "ai-tools") openAiStudyTools();
    if (modal === "shortcuts") openKeyboardShortcuts();
    setOpenedModal(modal);
  };

  return (
    <>
      <DrawerPrimitive.Root
        direction="right"
        open={isSidebarShown}
        onOpenChange={(open) => {
          if (open) {
            setOpenedModal("sidebar");
            return;
          }
          if (isSidebarShown) setOpenedModal("none");
        }}
      >
        <DrawerPrimitive.Trigger asChild>
          <Button variant="outline" size="iconXl" aria-label="Open menu">
            <Menu className="w-7 h-7" />
          </Button>
        </DrawerPrimitive.Trigger>
        <DrawerPrimitive.Portal>
          <DrawerPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80" />
          <DrawerPrimitive.Content
            className="fixed top-0 bottom-0 right-0 z-50 border-l-4 border-dashed shadow-lg outline-none w-72 sm:w-80 bg-background"
            onCloseAutoFocus={(e) => {
              // Closing for a dialog: leave focus to it (e.g. the login
              // input), instead of handing it back to the menu button.
              if (openedModal !== "none") e.preventDefault();
            }}
          >
            <DrawerPrimitive.Title className="sr-only">
              Navigation menu
            </DrawerPrimitive.Title>
            <DrawerPrimitive.Description className="sr-only">
              Site navigation links and settings
            </DrawerPrimitive.Description>
            <HeaderDrawerContent due={due} onAction={onAction} />
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Portal>
      </DrawerPrimitive.Root>
      <SettingsModal
        open={openedModal === "settings"}
        onOpenChange={(open) => setOpenedModal(open ? "settings" : "sidebar")}
      />
      <DebugInfoModal
        open={openedModal === "debug-info"}
        onOpenChange={(open) => setOpenedModal(open ? "debug-info" : "sidebar")}
      />
      <CumUseGraphModal
        open={openedModal === "cum-use-graph"}
        onOpenChange={(open) =>
          setOpenedModal(open ? "cum-use-graph" : "sidebar")
        }
      />
      <InstallAppModal
        open={openedModal === "install-guide"}
        onOpenChange={(open) =>
          setOpenedModal(open ? "install-guide" : "sidebar")
        }
      />
    </>
  );
};

export default HeaderDrawer;
