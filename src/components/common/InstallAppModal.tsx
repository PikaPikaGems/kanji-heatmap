import {
  forwardRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Download, UploadIcon, XCircle } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { ExternalTextLink } from "@/components/common/ExternalTextLink";
import { outLinks } from "@/lib/external-links";
import { promptInstall, useInstallStatus } from "@/lib/pwa-install";
import { SpanBadge } from "@/components/ui/badge";
import { useLocalStorageFlag } from "@/hooks/use-local-storage";

const INSTALLED_BADGE_DISMISSED_KEY = "installed-app-badge-dismissed";

const FIND_ADD_TO_HOME_SCREEN = (
  <>
    Find <strong>Add to Home Screen</strong> (scroll or tap{" "}
    <strong>View More</strong>)
  </>
);

const TAP_ADD_TO_HOME_SCREEN = (
  <>
    Tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>
  </>
);

const SHARE_LABEL = (
  <strong className="inline-flex items-center translate-y-0.5">
    <UploadIcon className="w-3 h-3 mx-1" /> Share
  </strong>
);

const SAFARI_STEPS: ReactNode[] = [
  <>
    Open the Share menu:
    <span className="block mt-1">
      <strong>iOS 27:</strong> tap <strong>≡</strong> on the left of the address
      bar, then {SHARE_LABEL}
    </span>
    <span className="block mt-1">
      <strong>iOS 26:</strong> tap <strong>···</strong> on the right of the
      address bar, then {SHARE_LABEL}
    </span>
  </>,
  FIND_ADD_TO_HOME_SCREEN,
  TAP_ADD_TO_HOME_SCREEN,
];

const CHROME_STEPS: ReactNode[] = [
  <>
    Tap the{" "}
    <strong className="inline-flex items-center gap-1 translate-y-0.5 mx-1">
      <UploadIcon className="w-3 h-3 mr-1" /> (share icon)
    </strong>{" "}
    on the right of the address bar
  </>,
  FIND_ADD_TO_HOME_SCREEN,
  TAP_ADD_TO_HOME_SCREEN,
];

const sectionHeadingCn =
  "mb-3 border-b-2 border-dotted text-xs font-extrabold uppercase tracking-widest text-muted-foreground text-left";

const BrowserGuide = ({
  name,
  steps,
}: {
  name: string;
  steps: ReactNode[];
}) => (
  <section>
    <h3 className={sectionHeadingCn}>{name}</h3>
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li key={index} className="flex gap-3 text-left">
          <span className="mt-0.5 flex shrink-0  text-foreground/30 justify-center rounded-full text-xs font-semibold tabular-nums">
            {index + 1}
          </span>
          <p className="min-w-0 text-xs leading-relaxed">{step}</p>
        </li>
      ))}
    </ol>
  </section>
);

export const InstallAppModalTrigger = forwardRef<
  HTMLButtonElement,
  ComponentProps<"button">
>(({ children = "Install on iOS Guide ♥️", ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    onPointerDown={(e) => e.stopPropagation()}
    className="inline-flex items-center gap-1 text-xs leading-loose underline cursor-pointer decoration-dotted underline-offset-4 hover:text-neon-accent whitespace-nowrap"
    {...props}
  >
    <Download size={14} />
    <strong>{children}</strong>
  </button>
));
InstallAppModalTrigger.displayName = "InstallAppModalTrigger";

/**
 * The sidebar's and kanji drawer's install entry: a "Yay! Installed! 🥳"
 * badge in the installed app (until dismissed), a one-tap
 * install where the browser offers it (Android, desktop Chrome/Edge), and
 * the iOS install guide everywhere else.
 */
export const InstallAppEntry = ({
  onOpenGuide,
}: {
  onOpenGuide: () => void;
}) => {
  const status = useInstallStatus();
  const [badgeDismissed, setBadgeDismissed] = useLocalStorageFlag(
    INSTALLED_BADGE_DISMISSED_KEY
  );
  if (status === "installed" && !badgeDismissed) {
    return (
      <SpanBadge variant="outline" className="gap-1.5 whitespace-nowrap">
        Yay! Installed! 🥳
        <button
          type="button"
          aria-label="Dismiss"
          title="Dismiss"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setBadgeDismissed(true)}
          className="-mr-1 rounded-full opacity-60 hover:opacity-100"
        >
          <XCircle className="w-3.5 h-3.5" />
        </button>
      </SpanBadge>
    );
  }
  if (status === "can-prompt") {
    return (
      <InstallAppModalTrigger onClick={promptInstall}>
        Install Kanji Heatmap ♥️
      </InstallAppModalTrigger>
    );
  }
  return <InstallAppModalTrigger onClick={onOpenGuide} />;
};

export const InstallAppModal = ({
  open: openProp,
  onOpenChange,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
} = {}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && <InstallAppEntry onOpenGuide={() => setOpen(true)} />}
      <ScrollableDialogContent
        size="md"
        title="Install Kanji Heatmap on iOS"
        description="Install Kanji Heatmap on iPhone or iPad"
        titleClassName="text-left"
        bodyClassName="px-5 sm:px-6"
      >
        <p className="mt-3 mb-5 text-xs font-bold text-left">
          Follow the steps below for full-screen access and one-tap launch — no
          App Store needed. Need help? Message us on{" "}
          <ExternalTextLink
            href={outLinks.discord}
            text="Discord,"
            className="px-0.5 py-0"
          />{" "}
          <ExternalTextLink
            href={outLinks.instagram}
            text="Instagram"
            className="px-0.5 py-0"
          />{" "}
          or{" "}
          <ExternalTextLink
            href={outLinks.twitter}
            text="X/Twitter."
            className="px-0.5 py-0"
          />
        </p>
        <div className="flex flex-col gap-6">
          <BrowserGuide name="Safari" steps={SAFARI_STEPS} />
          <BrowserGuide name="Chrome" steps={CHROME_STEPS} />
        </div>
      </ScrollableDialogContent>
    </Dialog>
  );
};
