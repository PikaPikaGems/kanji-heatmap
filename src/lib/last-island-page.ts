import { floatingIslandNavLinks } from "@/lib/pages/nav-links";

const ISLAND_PATHS = new Set(floatingIslandNavLinks.map((link) => link.href));

let lastPage = "/";

/** Remember the dashboard, `/` or `/mastery`, whichever was open last. */
export const rememberIslandPage = (path: string) => {
  if (ISLAND_PATHS.has(path)) lastPage = path;
};

/** Where the "←" on /bookmarks/edit goes back to. */
export const getLastIslandPage = () => lastPage;
