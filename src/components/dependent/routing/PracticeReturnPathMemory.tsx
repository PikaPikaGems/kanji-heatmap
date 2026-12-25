import { useLayoutEffect } from "react";
import {
  useLocation,
  useSearch,
} from "@/components/dependent/routing/router-hooks";
import { rememberIslandPage } from "@/lib/last-island-page";
import { rememberPracticeReturnHref } from "@/lib/practice-return-path";

/**
 * Keeps the last non-practice route so practice screens can leave via wouter,
 * and the last island page (dashboard, /, /mastery) for the "←" on
 * /bookmarks/edit.
 */
export const PracticeReturnPathMemory = () => {
  const [location] = useLocation();
  const search = useSearch();

  useLayoutEffect(() => {
    rememberPracticeReturnHref(search ? `${location}?${search}` : location);
    rememberIslandPage(location);
  }, [location, search]);

  return null;
};
