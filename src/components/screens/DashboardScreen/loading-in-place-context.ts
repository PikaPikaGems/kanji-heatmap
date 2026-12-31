import { createContext, useContext } from "react";

export const LoadingInPlaceContext = createContext(false);

/** Whether the panel around this is still loading: show a CountSkeleton, not a 0. */
export const useIsLoadingInPlace = () => useContext(LoadingInPlaceContext);
