import { type ReactNode, useState } from "react";
import { ExpandViewButton } from "@/components/common/ExpandViewButton";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";
import { StudyNotesTitle } from "./StudyNotesTitle";

/**
 * "Expand view" and the modal it opens. `children` is the same note as in the
 * drawer, drawn from the same state, so there is only ever one draft (and one
 * edit lock) however it is being looked at.
 */
export const StudyNotesExpandedView = ({
  kanji,
  children,
}: {
  kanji: string;
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex justify-start px-1 pt-4">
        <ExpandViewButton onClick={() => setOpen(true)} />
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <ScrollableDialogContent
          className="max-w-3xl"
          title={
            <span className="flex items-center gap-2 text-base">
              <StudyNotesTitle kanji={kanji} />
            </span>
          }
          description={`Your memory notes for ${kanji}`}
          bodyClassName="px-6"
        >
          {children}
        </ScrollableDialogContent>
      </Dialog>
    </>
  );
};
