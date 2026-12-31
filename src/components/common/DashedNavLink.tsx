import { ComponentType, SVGProps, forwardRef } from "react";
import { Link } from "@/components/dependent/routing";
import { NotificationDot } from "@/components/common/NotificationDot";
import { cn } from "@/lib/utils";

type IconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { className?: string }
>;

type DashedNavLinkProps = {
  href: string;
  title: string;
  /** In brackets after the title. Fades in, so it can arrive late. */
  count?: number;
  description?: string;
  Icon?: IconComponent;
  onClick?: () => void;
  onPointerDown?: (e: React.PointerEvent) => void;
  className?: string;
  /** Shows the due dot right after the title. */
  showDot?: boolean;
  /** Shares its row with another link: smaller text and icon. */
  half?: boolean;
  /** The full name when the title is short, e.g. "Practice" in a grid. */
  "aria-label"?: string;
};

// forwardRef required: HeaderDrawer wraps this in `<DrawerClose asChild>` via
// DashedNavLinkList's `wrapItem`, which injects a ref (vaul needs the anchor
// node to close the drawer / restore focus).
export const DashedNavLink = forwardRef<HTMLAnchorElement, DashedNavLinkProps>(
  (
    {
      href,
      title,
      count,
      description,
      Icon,
      onClick,
      onPointerDown,
      className,
      showDot,
      half,
      ...rest
    },
    ref
  ) => {
    const lastWordStart = title.lastIndexOf(" ") + 1;
    const countLabel = count !== undefined && (
      <span className="animate-fade-in-fast"> ({count})</span>
    );

    return (
      <Link
        ref={ref}
        href={href}
        onClick={onClick}
        onPointerDown={onPointerDown}
        className={cn(
          "block p-3 transition-colors border border-dashed rounded-lg hover:bg-accent",
          half && "px-2 py-2.5",
          className
        )}
        {...rest}
      >
        <div
          className={cn(
            "flex items-start text-sm font-semibold text-left",
            half && "text-[11px] leading-4"
          )}
        >
          {Icon && (
            <Icon
              className={cn(
                "mt-0.5 mr-2 size-4 shrink-0",
                half && "mt-px mr-1 size-3.5"
              )}
            />
          )}
          {/* The dot stays glued to the title's last word when it wraps,
              centered on the text's height. */}
          <span>
            {title.slice(0, lastWordStart)}
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span>
                {title.slice(lastWordStart)}
                {!half && countLabel}
              </span>
              {showDot && <NotificationDot />}
            </span>
            {/* Half a row can't fit the last word and a count side by side. */}
            {half && countLabel}
          </span>
        </div>
        {description && (
          <p className="mt-1 text-xs text-left text-muted-foreground">
            {description}
          </p>
        )}
      </Link>
    );
  }
);
DashedNavLink.displayName = "DashedNavLink";
