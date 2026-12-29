import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Holds back a drawer's content until the drawer has slid in, then fades it in.
 * Rendering heavy content (a kanji's info) in the same frame as the slide makes
 * phones skip most of the animation. The drawer unmounts this when it closes,
 * so every opening starts over.
 */
export const AfterDrawerSlidesIn = ({ children }: { children: ReactNode }) => {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [slidIn, setSlidIn] = useState(false);

  // Needed: waits for a CSS animation that runs on the drawer element, which
  // vaul owns. No render-time API or event handler here can tell when it ends.
  // Without an animation this shows the content right away.
  useEffect(() => {
    let unmounted = false;
    const drawer = placeholderRef.current?.closest("[data-vaul-drawer]");
    const animations = drawer?.getAnimations() ?? [];
    Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      if (!unmounted) setSlidIn(true);
    });
    return () => {
      unmounted = true;
    };
  }, []);

  if (!slidIn) return <div ref={placeholderRef} />;

  return (
    <div className="w-full h-full min-h-0 animate-fade-in-fast">{children}</div>
  );
};
