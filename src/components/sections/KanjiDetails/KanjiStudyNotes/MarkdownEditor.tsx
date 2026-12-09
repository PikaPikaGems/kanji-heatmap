import { type ReactNode, useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { EDITOR_HIGHLIGHT_CLASSES } from "./editorHighlightClasses";
import { getMarkdownHighlightSegments } from "./markdown";
import { utf8ByteLength } from "./utf8-bytes";
import { cnWarningTextColor } from "@/lib/generic-cn";

/*
 * HOW THIS EDITOR WORKS — and why the iOS-specific code below exists.
 *
 * The editor is two stacked layers: a transparent <textarea> on top (owns the
 * real text, caret, and selection) over a <pre> backdrop that renders the same
 * text with syntax colors. The illusion only holds while both layers compute
 * identical glyph positions, line breaks, and scroll offsets.
 *
 * Reported bug this file guards against: on iPhone, pasting text (e.g. the
 * copied `:vocab[...]` snippet from the editor tips) left the visible text
 * offset from the native caret. Two documented WebKit behaviors cause that:
 *
 *  1. iOS auto-scrolls a focused textarea (paste, typing near the bottom)
 *     WITHOUT reliably firing `scroll` events, so the backdrop stays behind —
 *     a vertical offset that looks like a padding bug. Fix: a focus-scoped
 *     rAF loop (`startScrollSyncLoop`) mirrors the scroll position every
 *     frame instead of trusting events.
 *  2. WebKit's glyph-shaping cache can go stale after edits near a wrap
 *     boundary, desyncing caret/wrapping from the overlay. Fix: a reflow
 *     nudge after each input (`nudgeGlyphLayout`).
 *
 * Both fixes are gated behind `isIOSLikeWebKit`, so desktop and Android
 * behavior is unchanged: there the backdrop syncs via the plain `onScroll`
 * handler, exactly as before.
 */

/**
 * Typography must match exactly on the backdrop and textarea — any padding,
 * size, kerning, or wrapping mismatch shifts caret/selection relative to the
 * highlights, so both layers share this class and pin every metric-affecting
 * property (kerning/ligatures off, text-size-adjust fixed, identical
 * wrapping). Bold/italic highlight spans are metric-safe: the mono stack is
 * fixed-pitch across weights/slants, CJK fallback glyphs are full-width, and
 * `font-synthesis: none` (set at :root) prevents synthetic faces from
 * changing advance widths.
 */
const sharedEditorTextClass = cn(
  "m-0 box-border appearance-none rounded-none p-3.5",
  "font-mono text-base font-normal not-italic leading-[1.55rem] tracking-normal",
  "[font-kerning:none] [font-variant-ligatures:none]",
  "text-left whitespace-pre-wrap break-words",
  "[-webkit-text-size-adjust:100%] [text-size-adjust:100%]",
  "border-0"
);

/**
 * True only on iOS-family WebKit (Safari plus every iOS browser shell, since
 * they all embed WebKit). Desktop and Android evaluate to false, keeping the
 * iOS workarounds below completely inert there — no rAF loop, no reflow
 * nudge, no behavior change.
 */
const isIOSLikeWebKit =
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("-webkit-touch-callout", "none");

export interface MarkdownEditorProps {
  value: string;
  /**
   * Byte budget (UTF-8) for the counter. Typing past it is allowed so a paste
   * isn't cut off mid-way; the owner decides what to do with an over-long note.
   * 0 means the limit isn't known (logged out): only the size is shown.
   */
  maxBytes: number;
  onChange: (value: string) => void;
  /** Read-only: the owner is saying why somewhere else (e.g. another tab). */
  disabled?: boolean;
  /** Left of the byte counter: save status. */
  status?: ReactNode;
  /** Grow to fill the parent instead of a fixed h-64. */
  fill?: boolean;
  autoFocus?: boolean;
}

export const MarkdownEditor = ({
  value,
  maxBytes,
  onChange,
  disabled = false,
  status,
  fill = false,
  autoFocus = false,
}: MarkdownEditorProps) => {
  const backdropRef = useRef<HTMLPreElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollSyncRafRef = useRef<number | null>(null);
  const segments = useMemo(() => getMarkdownHighlightSegments(value), [value]);
  const bytes = utf8ByteLength(value);
  const hasLimit = maxBytes > 0;
  const isOverLimit = hasLimit && bytes > maxBytes;

  const syncScrollNow = () => {
    const backdrop = backdropRef.current;
    const textarea = textareaRef.current;
    if (backdrop == null || textarea == null) {
      return;
    }
    backdrop.scrollTop = textarea.scrollTop;
    backdrop.scrollLeft = textarea.scrollLeft;
  };

  /**
   * iOS fix #1 (see file header): iOS WebKit auto-scrolls a focused textarea
   * (paste, typing near the bottom, caret moves) without reliably firing
   * scroll events, which leaves the highlight backdrop vertically offset from
   * the caret — the "text drifted away from the cursor after paste" bug.
   * While the textarea is focused, mirror its scroll position every animation
   * frame instead of trusting events. iOS-only; other platforms return
   * immediately and keep using the `onScroll` handler.
   */
  const startScrollSyncLoop = () => {
    if (!isIOSLikeWebKit || scrollSyncRafRef.current != null) {
      return;
    }
    const tick = () => {
      syncScrollNow();
      scrollSyncRafRef.current = requestAnimationFrame(tick);
    };
    scrollSyncRafRef.current = requestAnimationFrame(tick);
  };

  const stopScrollSyncLoop = () => {
    if (scrollSyncRafRef.current != null) {
      cancelAnimationFrame(scrollSyncRafRef.current);
      scrollSyncRafRef.current = null;
    }
  };

  // Effect needed: the rAF loop is an imperative subscription that must be
  // cancelled on unmount (blur never fires if the dialog unmounts while
  // focused); there is no render-time way to express that cleanup.
  useEffect(() => stopScrollSyncLoop, []);

  /**
   * iOS fix #2 (see file header): WebKit can leave the textarea's glyph
   * layout stale after edits near a wrap boundary — the caret and wrapping
   * visibly desync from the overlay even though both layers have identical
   * styles (WebKit-only shaping-cache bug). Toggling letter-spacing and
   * forcing a reflow invalidates the stale cache; the value is visually
   * imperceptible and removed immediately. Documented in
   * https://github.com/panphora/overtype/issues/116 (same overlay
   * architecture as this editor).
   */
  const nudgeGlyphLayout = () => {
    const textarea = textareaRef.current;
    if (textarea == null) {
      return;
    }
    textarea.style.setProperty("letter-spacing", "-0.001px", "important");
    void textarea.offsetHeight;
    textarea.style.removeProperty("letter-spacing");
  };

  return (
    <div className={cn(fill && "flex h-full min-h-0 flex-col")}>
      {/* No padding here — absolute backdrop + flowing textarea must share the same origin. */}
      <div
        className={cn(
          "relative overflow-hidden bg-background rounded-xl border-[3px] border-dotted border-border focus-within:border-ring focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
          fill && "min-h-0 flex-1",
          disabled && "opacity-60"
        )}
      >
        <pre
          ref={backdropRef}
          aria-hidden="true"
          className={cn(
            sharedEditorTextClass,
            "absolute inset-0 overflow-hidden pointer-events-none"
          )}
        >
          {segments.map((segment, index) => (
            <span
              key={`${segment.kind}-${index}`}
              className={cn(EDITOR_HIGHLIGHT_CLASSES[segment.kind])}
            >
              {segment.text}
            </span>
          ))}
          {"\n"}
        </pre>
        <textarea
          ref={textareaRef}
          aria-label="Kanji memory notes Markdown"
          value={value}
          disabled={disabled}
          rows={8}
          spellCheck={false}
          autoFocus={autoFocus}
          placeholder="Markdown works here plus useful extras! Japanese texts (e.g. 日本語, にほんご) are clickable on View Mode."
          className={cn(
            sharedEditorTextClass,
            "relative block w-full resize-none bg-transparent outline-none disabled:cursor-not-allowed",
            fill ? "h-full min-h-0" : "h-64",
            // Glyphs stay invisible so only the backdrop colors show; caret stays visible.
            "text-transparent caret-foreground [-webkit-text-fill-color:transparent]",
            // Translucent wash (not opaque lime) so backdrop text stays readable.
            // Also beat global `::selection { color: black !important }`.
            "selection:!bg-[rgb(127_255_0_/_0.25)] selection:!text-transparent",
            "selection:[-webkit-text-fill-color:transparent]",
            // Explicit fill (not unset) — unset inherits the parent's transparent fill.
            "placeholder:text-muted-foreground placeholder:[-webkit-text-fill-color:hsl(var(--muted-foreground))]"
          )}
          onChange={(event) => {
            onChange(event.target.value);
            // iOS only (inert elsewhere): after the edit is painted, clear
            // WebKit's stale glyph layout and re-sync the backdrop scroll —
            // paste both scrolls the textarea silently (fix #1) and can
            // leave stale shaping (fix #2).
            if (isIOSLikeWebKit) {
              requestAnimationFrame(() => {
                nudgeGlyphLayout();
                syncScrollNow();
              });
            }
          }}
          onScroll={syncScrollNow}
          onFocus={startScrollSyncLoop}
          onBlur={stopScrollSyncLoop}
        />
      </div>
      <div className="flex items-center justify-between gap-2 mt-1.5 pr-2">
        <div className="flex flex-wrap items-center min-w-0 gap-x-2 text-xs text-left">
          {status}
        </div>
        <p
          className={`shrink-0 text-xs text-right font-bold ${isOverLimit ? cnWarningTextColor : "text-muted-foreground"}`}
          aria-live="polite"
        >
          {hasLimit ? `${bytes} / ${maxBytes} bytes` : `${bytes} bytes`}
        </p>
      </div>
    </div>
  );
};
