import { useSyncExternalStore } from "react";

/**
 * Whether and how this page can be installed as an app (PWA), for the
 * install buttons in the sidebar, the kanji drawer and the dashboard card.
 *
 * - `installed`: running as the installed app, or just installed from this
 *   tab (`appinstalled`).
 * - `can-prompt`: the browser offered `beforeinstallprompt` (Chrome, Edge,
 *   Samsung Internet on Android and desktop), so one tap opens its own
 *   install dialog.
 * - `ios`: iPhone or iPad in the browser. Installing goes through the Share
 *   menu, so the install guide is shown. Safari can't tell whether the app is
 *   already on the home screen.
 * - `other`: none of the above (e.g. Firefox, desktop Safari).
 */
export type InstallStatus = "installed" | "can-prompt" | "ios" | "other";

/** Chrome's install event; not in TypeScript's DOM types. */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

// iPadOS Safari reports itself as a Mac by default ("Request Desktop
// Website" on iPhone too); real Macs have no touch points.
const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

let installed = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) listener();
};

/**
 * Starts listening for the browser's install events. Called once from
 * main.tsx before rendering, because `beforeinstallprompt` can fire before
 * any component mounts.
 */
export const startPwaInstallListeners = () => {
  installed = isStandalone();
  window.addEventListener("beforeinstallprompt", (event) => {
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    notify();
  });
  window
    .matchMedia("(display-mode: standalone)")
    .addEventListener("change", () => {
      installed = isStandalone();
      notify();
    });
};

const getStatus = (): InstallStatus => {
  if (installed) return "installed";
  if (deferredPrompt) return "can-prompt";
  if (isIOS()) return "ios";
  return "other";
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useInstallStatus = () =>
  useSyncExternalStore(subscribe, getStatus, () => "other" as const);

/**
 * Opens the browser's own install dialog. The event can be used only once,
 * so it is dropped afterwards; the browser may offer a new one on a later
 * visit if the user dismissed the dialog.
 */
export const promptInstall = async () => {
  const event = deferredPrompt;
  if (!event) return;
  deferredPrompt = null;
  notify();
  await event.prompt();
};
