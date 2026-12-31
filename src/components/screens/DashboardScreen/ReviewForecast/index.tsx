import { DashboardPanel } from "../DashboardPanel";
import { ReviewForecastBody } from "./ReviewForecastBody";

/** Collapsible dashboard section: the reviews already scheduled, by day. */
export const ReviewForecast = () => (
  <DashboardPanel title="Review Forecast" defaultOpen>
    <ReviewForecastBody />
  </DashboardPanel>
);
