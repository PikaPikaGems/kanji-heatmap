import { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { GenericPopover } from "./GenericPopover";
import { cn } from "@/lib/utils";

export const BadgeWithPopover = ({
  name,
  desc,
  icon,
  className,
}: {
  name: ReactNode;
  desc?: ReactNode;
  icon?: ReactNode;
  /** Extra badge classes, e.g. a level tint's border and background. */
  className?: string;
}) => {
  if (desc == null) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "px-4 m-1 cursor-not-allowed whitespace-nowrap",
          className
        )}
      >
        {icon && <span className="mr-1 opacity-70">{icon}</span>}
        {name}
      </Badge>
    );
  }

  return (
    <GenericPopover
      showArrow={false}
      contentClassName="w-64 text-xs"
      trigger={
        <button>
          <Badge
            variant="outline"
            className={cn(
              "cursor-pointer hover:bg-neon-accent hover:text-black whitespace-nowrap m-1 px-4",
              className
            )}
          >
            {icon && <span className="mr-1 opacity-70">{icon}</span>}
            {name}
          </Badge>
        </button>
      }
      content={desc}
    />
  );
};
