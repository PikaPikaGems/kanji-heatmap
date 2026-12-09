import { useState } from "react";
import { NoticeCard, NoticeCardButton } from "@/components/common/NoticeCard";
import { InstallAppModal } from "@/components/common/InstallAppModal";
import { useLocalStorageFlag } from "@/hooks/use-local-storage";
import { cnDottedUnderlineTrigger } from "@/lib/generic-cn";
import { promptInstall, useInstallStatus } from "@/lib/pwa-install";

const DISMISSED_KEY = "install-app-card-dismissed";

/**
 * The dashboard's "install the app" card, at the bottom of the page. On
 * iPhone and iPad it opens the install guide; where the browser offers its
 * own install dialog (Android, desktop Chrome/Edge) it installs in one tap.
 * Hidden in the installed app, on other browsers, and once dismissed.
 */
export const InstallAppCard = () => {
  const status = useInstallStatus();
  const [dismissed, setDismissed] = useLocalStorageFlag(DISMISSED_KEY);
  const [guideOpen, setGuideOpen] = useState(false);

  if (dismissed) return null;
  if (status === "installed" || status === "other") return null;

  const isIOS = status === "ios";
  return (
    <>
      <NoticeCard
        icon="📲"
        title={
          isIOS ? "Install Kanji Heatmap on iOS." : "Install Kanji Heatmap."
        }
        action={
          <NoticeCardButton
            variant="secondary"
            onClick={isIOS ? () => setGuideOpen(true) : promptInstall}
          >
            {isIOS ? "Show me how" : "Install"}
          </NoticeCardButton>
        }
      >
        Full screen and one tap from your home screen. No App Store needed.{" "}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className={`${cnDottedUnderlineTrigger} whitespace-nowrap`}
        >
          Don&apos;t show again
        </button>
      </NoticeCard>
      {isIOS && (
        <InstallAppModal open={guideOpen} onOpenChange={setGuideOpen} />
      )}
    </>
  );
};
