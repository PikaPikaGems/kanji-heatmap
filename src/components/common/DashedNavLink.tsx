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
  /**
   * Half a row wide: smaller text, with the icon in its first line, so
   * "Bookmarks (2426)" has the whole second line.
   */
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

    return (
      <Link
        ref={ref}
        href={href}
        onClick={onClick}
        onPointerDown={onPointerDown}
        className={cn(
          "block p-3 transition-colors border border-dashed rounded-lg hover:bg-accent",
          half && "flex items-center px-2 py-2.5",
          className
        )}
        {...rest}
      >
        <div
          className={cn(
            "text-sm font-semibold text-left",
            half ? "text-xs" : "flex"
          )}
        >
          {Icon && (
            <Icon
              className={cn(
                "mr-2 size-4 shrink-0 mt-0.5",
                half && "inline mr-1.5 mt-0 align-text-bottom"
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
                {count !== undefined && (
                  <span className="animate-fade-in-fast"> ({count})</span>
                )}
              </span>
              {showDot && <NotificationDot />}
            </span>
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
