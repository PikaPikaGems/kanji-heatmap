import type { ReactNode } from "react";
import type { CardType } from "engine-contract";
import { Eye, PenLine, type LucideIcon } from "lucide-react";
import { GenericPopover } from "@/components/common/GenericPopover";
import { InfoIcon } from "@/components/icons";
import type { ProgressCell } from "./progress-fields";

/** A field name; tapping it opens the field's definition. */
export const FieldLabel = ({
  label,
  definition,
  title = label,
  heading = title,
}: {
  /** "" for only the ⓘ, after a title that already names the field. */
  label: string;
  /** What it is about, for screen readers and as the definition's heading. */
  title?: string;
  /** Another heading for the definition. */
  heading?: string;
  definition: ReactNode;
}) => (
  <GenericPopover
    trigger={
      <button
        type="button"
        aria-label={label ? undefined : `About ${title}`}
        className="text-xs text-left rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {label}
        {/* No-break space: the icon never wraps onto a line of its own. */}
        {" "}
        <InfoIcon className="inline-block -translate-y-px" size={12} />
      </button>
    }
    content={
      <div className="px-4 py-3 text-xs text-left w-60">
        <p className="mb-1 font-bold">{heading}</p>
        {typeof definition === "string" ? <p>{definition}</p> : definition}
      </div>
    }
  />
);

/** A field's value, after its band's swatch when it has one. */
export const FieldValue = ({ cell }: { cell: ProgressCell }) => (
  <span className="flex items-center gap-1.5">
    {cell.swatchCn ? (
      <span
        className={`inline-block size-3 shrink-0 rounded-sm border border-black/20 dark:border-white/25 ${cell.swatchCn}`}
        aria-hidden
      />
    ) : null}
    {cell.text}
  </span>
);

const CARD_TYPE_ICONS: Record<CardType, LucideIcon> = {
  writing: PenLine,
  reading: Eye,
  secondaryReading: Eye,
};

export const CardTypeIcon = ({
  cardType,
  className,
}: {
  cardType: CardType;
  className: string;
}) => {
  const Icon = CARD_TYPE_ICONS[cardType];
  return <Icon className={className} aria-hidden />;
};
