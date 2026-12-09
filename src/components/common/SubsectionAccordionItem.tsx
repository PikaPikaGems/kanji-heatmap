import type { ReactNode } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/**
 * A smaller collapsible part inside a section. Goes inside an `Accordion`;
 * `title` is also its value.
 *
 * - `plain` (default): the dashboard's parts, styled like the Fill in the
 *   Kanji groups (dashed rule between parts, dotted rule beside the body).
 * - `card`: the kanji drawer's parts, each its own dashed card with a small
 *   uppercase title, so they read as one level below the drawer's sections.
 *   Give their `Accordion` a gap (e.g. `flex flex-col gap-2`).
 */
export const SubsectionAccordionItem = ({
  title,
  children,
  variant = "plain",
}: {
  title: string;
  children: ReactNode;
  variant?: "plain" | "card";
}) => {
  if (variant === "card") {
    return (
      <AccordionItem
        value={title}
        className="border border-dashed rounded-2xl border-foreground/20 bg-muted/10"
      >
        <AccordionTrigger className="px-4 py-3 text-xs font-bold tracking-wide text-left uppercase text-muted-foreground hover:no-underline hover:text-foreground data-[state=open]:text-foreground">
          {title}
        </AccordionTrigger>
        <AccordionContent className="px-2 pt-0 pb-3 sm:px-3">
          {children}
        </AccordionContent>
      </AccordionItem>
    );
  }

  return (
    <AccordionItem
      value={title}
      className="border-b-2 border-dashed last:border-b-0"
    >
      <AccordionTrigger className="py-3 text-left hover:no-underline">
        <span className="text-sm font-semibold">{title}</span>
      </AccordionTrigger>
      <AccordionContent className="pt-1 pl-3 border-l-2 border-dotted">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
};
