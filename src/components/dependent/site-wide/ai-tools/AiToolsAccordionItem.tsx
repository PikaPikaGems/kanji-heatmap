import type { ReactNode } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

/**
 * One collapsible row of an AI Study Tools tab (API keys, Tools, Usage &
 * Saved): a bold title with a short summary under it, and its content set
 * off by a dotted line on the left.
 */
export const AiToolsAccordionItem = ({
  value,
  title,
  summary,
  contentClassName,
  children,
}: {
  value: string;
  title: ReactNode;
  summary: ReactNode;
  contentClassName?: string;
  children: ReactNode;
}) => (
  <AccordionItem value={value} className="border-b border-dotted">
    <AccordionTrigger className="py-3 text-left hover:no-underline">
      <span className="flex flex-col">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs font-normal">{summary}</span>
      </span>
    </AccordionTrigger>
    <AccordionContent
      className={cn(
        "pt-1.5 pb-4 pl-3 pr-1.5 border-l-2 border-dotted",
        contentClassName
      )}
    >
      {children}
    </AccordionContent>
  </AccordionItem>
);
