import { type ReactNode, useState } from "react";
import { ExpandViewButton } from "@/components/common/ExpandViewButton";
import { Dialog } from "@/components/ui/dialog";
import { ScrollableDialogContent } from "@/components/ui/scrollable-dialog-content";

/**
 * "Expand view" under a drawer section, and the modal it opens. `children` is
 * the section again, drawn from the same state as in the drawer, so a draft or
 * a page is the same however it is being looked at.
 */
export const ExpandedView = ({
  title,
  description,
  className,
  showButton = true,
  children,
}: {
  title: ReactNode;
  description: string;
  /** The modal's, e.g. a narrower max width. */
  className?: string;
  /** Off while there is nothing to expand; an open modal stays open. */
  showButton?: boolean;
  children: ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {showButton && (
        <div className="flex justify-start px-1 pt-4">
          <ExpandViewButton onClick={() => setOpen(true)} />
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <ScrollableDialogContent
          className={className}
          title={title}
          description={description}
          bodyClassName="px-6"
        >
          {children}
        </ScrollableDialogContent>
      </Dialog>
    </>
  );
};
