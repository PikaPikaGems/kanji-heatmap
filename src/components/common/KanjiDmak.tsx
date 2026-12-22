/* eslint-disable @typescript-eslint/no-explicit-any */
import Raphael from "raphael";
import "dmak";
import { useEffect, useId, useState } from "react";
import { PracticeButton } from "@/components/ui/practice-button";
import { PlayCircle, Snail } from "@/components/icons";
import { installSafeDmakLoader } from "@/lib/dmak-safe-loader";
import { fetchKanjiSvg } from "@/lib/kanji-svg-url";
import {
  StrokeOrderLoading,
  StrokeOrderUnavailable,
} from "@/components/common/StrokeOrderUnavailable";
import { StrokeAnimationSettingsPopover } from "./StrokeAnimationSettingsPopover";
import { useStrokeAnimationSettings } from "@/hooks/use-stroke-animation-settings";
import { AnimationSpeed, dmakStepForSpeed } from "./kanji-dmak-speeds";

// Stock dmak fetches the SVG again and crashes on a null kvg: root — install
// our loader, which reads the text fetched below, once.
installSafeDmakLoader();

// "loading" lasts until dmak has parsed the strokes.
type SvgLoadStatus = "loading" | "ready" | "error";

export const KanjiDMAK = ({
  kanji,
  step,
  size,
  staticMode = false,
  gridShow = true,
  onUnavailableChange,
}: {
  kanji: string;
  step?: number;
  size: number;
  // when true: draws all strokes instantly
  staticMode?: boolean;
  gridShow?: boolean;
  /** Fired when the SVG becomes unavailable or recovers (e.g. hint blur). */
  onUnavailableChange?: (unavailable: boolean) => void;
}) => {
  const id = useId();
  const kanjiId = `${id}-${kanji}-draw`;
  const [retryKey, setRetryKey] = useState(0);
  const [status, setStatus] = useState<SvgLoadStatus>("loading");
  const [loaded, setLoaded] = useState<{ kanji: string; svg: string } | null>(
    null
  );
  // Never hand dmak the previous kanji's SVG while the next one loads.
  const svg = loaded?.kanji === kanji ? loaded.svg : null;
  const [{ showStrokeOrderNumbers }] = useStrokeAnimationSettings();

  // Needed: fetch the SVG (local, else CDN); no render-time API for this.
  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    // Reset so a retry re-creates dmak even when the SVG comes back the same.
    setLoaded(null);
    onUnavailableChange?.(false);

    fetchKanjiSvg(kanji, controller.signal)
      .then((found) => {
        if (controller.signal.aborted) return;
        setLoaded(found && { kanji, svg: found.svg });
        if (found == null) {
          setStatus("error");
          onUnavailableChange?.(true);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        onUnavailableChange?.(true);
      });

    return () => controller.abort();
  }, [kanji, retryKey, onUnavailableChange]);

  // Needed: dmak + Raphael mount into a DOM node; no declarative equivalent.
  useEffect(() => {
    if (svg == null) return;

    (window as any).Raphael = Raphael;

    const dmak = new (window as any).Dmak(kanji, {
      element: kanjiId,
      // Our loader (dmak-safe-loader.ts) takes the SVG text here, not a uri.
      uri: svg,
      height: size,
      width: size,
      step: step,
      // NOTE: dmak's stroke.animated is an object { drawing, erasing }, not a boolean.
      // Passing a plain boolean breaks stroke.animated.drawing access — do not change.
      stroke: {
        ...(staticMode ? { animated: { drawing: false, erasing: false } } : {}),
        attr: { stroke: "random" },
        order: { visible: showStrokeOrderNumbers },
      },

      grid: { show: gridShow },
      // No strokes means the SVG could not be parsed; show the retry state
      // instead of a blank box.
      loaded: (strokes: unknown[]) => {
        const ok = strokes.length > 0;
        setStatus(ok ? "ready" : "error");
        if (!ok) onUnavailableChange?.(true);
      },
    });

    return () => {
      dmak.pause();
      // Strict Mode re-runs this effect on the same host — clear leftover SVG.
      document.getElementById(kanjiId)?.replaceChildren();
      // Keep window.Raphael set; other KanjiDMAK instances may still need it.
    };
  }, [
    svg,
    onUnavailableChange,
    kanji,
    kanjiId,
    step,
    size,
    staticMode,
    gridShow,
    showStrokeOrderNumbers,
  ]);

  if (status === "error") {
    return (
      <StrokeOrderUnavailable
        size={size}
        onRetry={() => setRetryKey((k) => k + 1)}
      />
    );
  }

  // The host stays mounted while loading: dmak draws into it, and the snail
  // sits on top until the strokes are ready. Sized to avoid layout shift.
  // The snail fades in after a beat so quick loads (e.g. a replay, which
  // remounts and refetches the cached SVG) never flash it.
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div id={kanjiId} style={{ width: size, height: size }} />
      {status === "loading" && (
        <div className="absolute inset-0 animate-[fade-in_0.2s_ease-out_300ms_both]">
          <StrokeOrderLoading size={size} />
        </div>
      )}
    </div>
  );
};

/**
 * Replayable stroke-order animation: click (or Enter/Space) on the drawing
 * replays it; the two buttons replay at fast/slow speed. Layout is left to
 * the parent container; the className props carry the per-screen styling.
 */
export const StrokeOrderReplay = ({
  kanji,
  size,
  replayClassName,
  buttonRowClassName = "flex justify-center space-x-2",
  buttonClassName,
  showSettings = false,
}: {
  kanji: string;
  size: number;
  replayClassName?: string;
  buttonRowClassName?: string;
  buttonClassName?: string;
  showSettings?: boolean;
}) => {
  const [key, setKey] = useState(1);
  const [speed, setSpeed] = useState<AnimationSpeed>("fast");
  const [unavailable, setUnavailable] = useState(false);
  const [settings] = useStrokeAnimationSettings();
  const replay = () => setKey((x) => x + 1);

  return (
    <>
      <div className={replayClassName} style={{ height: size }}>
        {/* Overlay border so dotted stroke doesn't change the box's layout size. */}
        <div
          className="relative overflow-hidden rounded-3xl shrink-0"
          style={{ width: size, height: size }}
        >
          <div
            role="button"
            tabIndex={unavailable ? -1 : 0}
            title={unavailable ? undefined : "Replay stroke order"}
            aria-disabled={unavailable || undefined}
            className={unavailable ? undefined : "cursor-pointer"}
            style={{ width: size, height: size }}
            onClick={unavailable ? undefined : replay}
            onKeyDown={
              unavailable
                ? undefined
                : (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      replay();
                    }
                  }
            }
          >
            {/** key needed to redraw on change  */}
            <div
              key={`${kanji}-${speed}-${key}-${settings.fastSpeed}-${settings.slowSpeed}-${settings.showStrokeOrderNumbers}`}
            >
              <KanjiDMAK
                kanji={kanji}
                step={dmakStepForSpeed(speed, settings)}
                size={size}
                onUnavailableChange={setUnavailable}
              />
            </div>
          </div>
          <div
            aria-hidden
            className="absolute inset-0 border-2 border-dotted pointer-events-none rounded-3xl border-foreground"
          />
          {showSettings && (
            <div className="absolute z-10 top-3 left-3">
              <StrokeAnimationSettingsPopover />
            </div>
          )}
        </div>
      </div>
      <div className={buttonRowClassName}>
        <PracticeButton
          size="icon"
          className={buttonClassName}
          disabled={unavailable}
          onClick={() => {
            setSpeed("fast");
            replay();
          }}
        >
          <PlayCircle />
          <span className="sr-only">Animate</span>
        </PracticeButton>
        <PracticeButton
          size="icon"
          variant="secondary"
          className={buttonClassName}
          disabled={unavailable}
          onClick={() => {
            setSpeed("slow");
            replay();
          }}
        >
          <Snail />
          <span className="sr-only">Animate Slowly</span>
        </PracticeButton>
      </div>
    </>
  );
};
