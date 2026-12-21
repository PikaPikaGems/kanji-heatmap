import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./level-colors.css";
import App from "./App.tsx";
import { AppResetProvider } from "@/providers/app-reset-provider";
import { startEngine } from "@/lib/engine/engine";
import { removeLegacyStudyData } from "@/lib/engine/legacy-storage-cleanup";
import { reloadOnStaleChunk } from "@/lib/reload-on-stale-chunk";
import { startPwaInstallListeners } from "@/lib/pwa-install";
import { startLevelColorScheme } from "@/lib/settings/level-color-scheme";

reloadOnStaleChunk();
removeLegacyStudyData();
startEngine();
startPwaInstallListeners();
startLevelColorScheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppResetProvider>
      <App />
    </AppResetProvider>
  </StrictMode>
);
