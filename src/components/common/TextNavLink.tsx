import { forwardRef } from "react";
import { Link } from "@/components/dependent/routing";
import { formatShortCount } from "@/lib/format-count";
import { cnSmallTextAction } from "@/lib/generic-cn";
import type { NavLinkItem } from "@/lib/pages/nav-links";

type TextNavLinkProps = Pick<
  NavLinkItem,
  "href" | "title" | "count" | "Icon" | "clearsSearchText"
> &
  Pick<React.ComponentProps<"a">, "onClick" | "onPointerDown" | "aria-label">;

/**
 * A menu link that stays in the background: the install entry's small dotted
 * underline text instead of DashedNavLink's box.
 */
// forwardRef required: like DashedNavLink, HeaderDrawer wraps this in
// `<DrawerClose asChild>`, which injects a ref.
export const TextNavLink = forwardRef<HTMLAnchorElement, TextNavLinkProps>(
  ({ title, count, Icon, ...props }, ref) => (
    <Link ref={ref} className={cnSmallTextAction} {...props}>
      <Icon className="size-3.5 shrink-0" />
      <strong>
        {/* One string: a separate element for the count would get its own
            underline, with a visible break between the two. */}
        {count === undefined ? title : `${title} (${formatShortCount(count)})`}
      </strong>
    </Link>
  )
);
TextNavLink.displayName = "TextNavLink";
