import { type ReactNode, useState } from "react";
import { PracticeButton } from "@/components/ui/practice-button";
import { SegmentedTabsList } from "@/components/ui/segmented-tabs";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { usePopoverActions } from "@/components/dependent/routing/popover-actions-context";
import { useCoarsePointer } from "@/hooks/use-coarse-pointer";
import { cn } from "@/lib/utils";
import { HighlightKanjiSwitch } from "./HighlightKanjiSwitch";
import { MarkdownEditor, type MarkdownEditorProps } from "./MarkdownEditor";
import { MarkdownPreview } from "./MarkdownPreview";
import { StudyNotesTipsPopover } from "./StudyNotesTipsPopover";
import { ExpandedView } from "@/components/common/ExpandedView";
import { StudyNotesTitle } from "./StudyNotesTitle";
import { StudyNotesFullscreenEditor } from "./StudyNotesFullscreenEditor";

export type NotesMode = "edit" | "view";

/**
 * The note UI shared by the signed-out and signed-in notes: the Edit / View
 * tabs, the markdown editor (a full-screen one on touch devices) and the
 * preview, with "Expand view" that shows it all in a modal. It owns no note
 * data; the parent decides what is shown and what a mode change means
 * (starting a draft, saving, taking the editor lock).
 */
export const StudyNotesPanel = ({
  kanji,
  mode,
  onModeChange,
  viewSource,
  editor,
  notices,
}: {
  kanji: string;
  mode: NotesMode;
  onModeChange: (mode: NotesMode) => void;
  /** Markdown shown in View mode. */
  viewSource: string;
  editor: Pick<
    MarkdownEditorProps,
    "value" | "maxBytes" | "onChange" | "disabled" | "status"
  >;
  /**
   * Messages above the note; also shown above the full-screen editor. Gets
   * `openEditor`, which enters Edit Mode like the Edit Mode tab does (and
   * opens the full-screen editor on touch screens).
   */
  notices?: (openEditor: () => void) => ReactNode;
}) => {
  const isCoarsePointer = useCoarsePointer();
  // Not on touch screens, which already write in the full-screen editor, nor
  // in the game's kanji info modal: it would open a modal on that one.
  const canExpand = usePopoverActions() && !isCoarsePointer;
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  // The full-screen editor only exists while editing, so the parent leaving
  // edit mode (another device changed the note) closes it too.
  const fullscreenVisible =
    isCoarsePointer && fullscreenOpen && mode === "edit";

  const openEditor = () => {
    onModeChange("edit");
    if (isCoarsePointer) {
      setFullscreenOpen(true);
    }
  };

  const noticeNodes = notices?.(openEditor);

  const handleModeChange = (value: string) => {
    const next = value as NotesMode;
    onModeChange(next);
    if (next === "edit" && isCoarsePointer) {
      setFullscreenOpen(true);
    }
  };

  const handleFullscreenOpenChange = (open: boolean) => {
    setFullscreenOpen(open);
    if (!open && editor.value.trim().length > 0) {
      onModeChange("view");
    }
  };

  // The drawer and the modal show the same note, both from this state.
  const renderNote = (expanded: boolean) => (
    <>
      {noticeNodes ? (
        <div className="flex flex-col gap-2 mb-3">{noticeNodes}</div>
      ) : null}
      <Tabs value={mode} onValueChange={handleModeChange}>
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
          <SegmentedTabsList
            value={mode}
            label="Kanji memory notes mode"
            className="mb-2"
            options={[
              { value: "edit", label: "Edit Mode" },
              { value: "view", label: "View Mode" },
            ]}
          />
          {mode === "view" ? (
            <HighlightKanjiSwitch className="mb-2 pl-2 sm:ml-auto" />
          ) : null}
        </div>
        <TabsContent
          value="edit"
          className="mt-1.5 motion-safe:data-[state=active]:animate-in motion-safe:data-[state=active]:fade-in-0 motion-safe:data-[state=active]:slide-in-from-bottom-1 motion-safe:data-[state=active]:duration-200"
        >
          {isCoarsePointer ? (
            <div className="flex flex-col items-stretch gap-3 rounded-xl border-[3px] border-dashed border-border bg-background px-4 py-8 text-center">
              <PracticeButton
                size="lg"
                disabled={editor.disabled}
                onClick={() => setFullscreenOpen(true)}
              >
                {editor.value.trim().length > 0
                  ? "Continue writing"
                  : "Start writing"}
              </PracticeButton>
              {editor.status ? (
                <div className="flex justify-center text-xs">
                  {editor.status}
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <div className="text-left">
                <StudyNotesTipsPopover className="mb-3" />
              </div>
              {/* Taller in the modal, which has the room for it. */}
              <div className={cn(expanded && "h-[55dvh]")}>
                <MarkdownEditor {...editor} fill={expanded} />
              </div>
            </>
          )}
        </TabsContent>
        <TabsContent
          value="view"
          className="mt-1.5 motion-safe:data-[state=active]:animate-in motion-safe:data-[state=active]:fade-in-0 motion-safe:data-[state=active]:slide-in-from-bottom-1 motion-safe:data-[state=active]:duration-200"
        >
          <div className="overflow-hidden bg-background rounded-xl border-[3px] border-dashed pb-4 border-border">
            <MarkdownPreview source={viewSource} onEmptyClick={openEditor} />
          </div>
        </TabsContent>
      </Tabs>
    </>
  );

  return (
    <div
      className="px-1 pt-2 pb-3"
      onKeyDown={(event) => event.stopPropagation()}
    >
      {renderNote(false)}
      {canExpand && (
        <ExpandedView
          className="max-w-3xl"
          title={
            <span className="flex items-center gap-2 text-base">
              <StudyNotesTitle kanji={kanji} />
            </span>
          }
          description={`Your memory notes for ${kanji}`}
        >
          {renderNote(true)}
        </ExpandedView>
      )}

      {isCoarsePointer ? (
        <StudyNotesFullscreenEditor
          open={fullscreenVisible}
          onOpenChange={handleFullscreenOpenChange}
          kanji={kanji}
          notices={noticeNodes}
          {...editor}
        />
      ) : null}
    </div>
  );
};
