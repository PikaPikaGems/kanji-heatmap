import { ReactNode, useId } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const SimpleAccordion = ({
  trigger,
  children,
  defaultOpen,
  open,
  onOpenChange,
}: {
  trigger: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  /** With `onOpenChange`: the parent keeps the open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) => {
  const accordionId = useId();
  const id = `accordion-${accordionId}`;
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultOpen ? id : undefined}
      value={open === undefined ? undefined : open ? id : ""}
      onValueChange={(value) => onOpenChange?.(value === id)}
    >
      <AccordionItem value={id}>
        <AccordionTrigger className="flex justify-start p-2 space-x-2 text-xl text-left focus:outline-none">
          {trigger}
        </AccordionTrigger>
        <AccordionContent>{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default SimpleAccordion;
