import type { ReactNode } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/**
 * A smaller collapsible part inside a section (e.g. Kanji Mastery's parts on
 * the dashboard), styled like the Fill in the Kanji groups. Goes inside an
 * `Accordion`; `title` is also its value, unless the title can change (a count).
 */
export const SubsectionAccordionItem = ({
  title,
  value = title,
  hint,
  children,
}: {
  title: string;
  value?: string;
  /** A quieter line under the title. */
  hint?: string;
  children: ReactNode;
}) => (
  <AccordionItem
    value={value}
    className="border-b-2 border-dashed last:border-b-0"
  >
    <AccordionTrigger className="py-3 text-left hover:no-underline">
      <span className="flex flex-col">
        <span className="text-sm font-semibold">{title}</span>
        {hint && (
          <span className="text-xs font-normal text-muted-foreground">
            {hint}
          </span>
        )}
      </span>
    </AccordionTrigger>
    <AccordionContent className="pt-1 pl-3 border-l-2 border-dotted">
      {children}
    </AccordionContent>
  </AccordionItem>
);
