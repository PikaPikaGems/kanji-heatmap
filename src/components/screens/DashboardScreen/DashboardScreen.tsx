import useHtmlDocumentTitle from "@/hooks/use-html-document-title";
import { ScreenShell } from "@/components/common/ScreenShell";
import { DashboardAccountBanner } from "./DashboardAccountBanner";
import { InstallAppCard } from "./InstallAppCard";
import { StatsOverview } from "./StatsOverview";
import { ActivityCalendarHeatmap } from "./ActivityCalendarHeatmap";
import { SpeedKatakanaHeatmap } from "./SpeedKatakanaHeatmap";
import { FillTheKanjiHeatmap } from "./FillTheKanjiHeatmap";
import { BookmarksBreakdown } from "./BookmarksBreakdown";
import { KanjiMastery } from "./KanjiMastery";
import { ReviewForecast } from "./ReviewForecast";
import { HeatmapPopoverProvider } from "./HeatmapGrid";

const showTitle = false;
const DashboardScreen = () => {
  useHtmlDocumentTitle("Dashboard");

  return (
    <ScreenShell>
      <header className="text-center">
        {showTitle && (
          <h1 className="text-3xl font-extrabold tracking-tight">
            Your Progress
          </h1>
        )}
      </header>

      <DashboardAccountBanner />

      <HeatmapPopoverProvider>
        <StatsOverview />
        <ActivityCalendarHeatmap />
        <ReviewForecast />
        <KanjiMastery />
        <FillTheKanjiHeatmap />
        <SpeedKatakanaHeatmap />
      </HeatmapPopoverProvider>
      <BookmarksBreakdown />
      <InstallAppCard />
    </ScreenShell>
  );
};

export default DashboardScreen;
