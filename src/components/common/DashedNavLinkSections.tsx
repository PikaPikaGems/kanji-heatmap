import { Fragment, type ReactNode } from "react";
import { DashedNavLink } from "@/components/common/DashedNavLink";
import { TextNavLink } from "@/components/common/TextNavLink";
import type { NavLinkItem, NavLinkSection } from "@/lib/pages/nav-links";
import { cn } from "@/lib/utils";

export type NavLinkListProps = {
  /** Layout of the links inside each section. */
  listClassName?: string;
  /** Overrides on each link's box, e.g. filled tiles instead of dashed borders. */
  itemClassName?: string;
  onItemClick?: () => void;
  onItemPointerDown?: (e: React.PointerEvent) => void;
  /** Hrefs that show the due dot. */
  dotHrefs?: ReadonlySet<string>;
  wrapItem?: (link: ReactNode, item: NavLinkItem) => ReactNode;
  /** Titles only, no subtitles (the sidebar menu still has them). */
  hideDescriptions?: boolean;
};

/** A section heading's text, with its ⭐️ when starred. */
export const NavSectionHeadingText = ({
  section,
}: {
  section: NavLinkSection;
}) => (
  <>
    {section.heading}
    {/* Full opacity: the heading's faded color would dim the emoji. */}
    {section.starred && (
      <span aria-hidden className="text-foreground">
        {" "}
        ⭐️
      </span>
    )}
  </>
);

/** One section's links. */
export const NavSectionLinks = ({
  links,
  listClassName,
  itemClassName,
  onItemClick,
  onItemPointerDown,
  dotHrefs,
  wrapItem,
  hideDescriptions,
}: NavLinkListProps & { links: NavLinkItem[] }) => {
  const renderLink = (item: NavLinkItem) => {
    const shared = {
      href: item.href,
      title: item.title,
      "aria-label": item.ariaLabel,
      Icon: item.Icon,
      onClick: onItemClick,
      onPointerDown: onItemPointerDown,
    };
    const link = item.quiet ? (
      <TextNavLink
        count={item.count}
        clearsSearchText={item.clearsSearchText}
        {...shared}
      />
    ) : (
      <DashedNavLink
        description={hideDescriptions ? undefined : item.description}
        showDot={dotHrefs?.has(item.href)}
        className={itemClassName}
        {...shared}
      />
    );

    return (
      <Fragment key={item.title}>
        {wrapItem ? wrapItem(link, item) : link}
      </Fragment>
    );
  };
  const quietLinks = links.filter((item) => item.quiet);

  return (
    <div className={cn(listClassName)}>
      {links.filter((item) => !item.quiet).map(renderLink)}
      {quietLinks.length > 0 && (
        // One centered row, "Edit Bookmarks (5) · Edit Pile (12)", that wraps
        // after the dot when it doesn't fit.
        <div className="flex flex-wrap items-center justify-center gap-x-1 sm:gap-x-3 pt-1">
          {quietLinks.map((item, index) => (
            <span
              key={item.title}
              className="inline-flex items-center gap-1 sm:gap-3"
            >
              {renderLink(item)}
              {index < quietLinks.length - 1 && (
                <span aria-hidden className="text-xs font-bold">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Menu links grouped into sections, each under a small heading styled like
 * the sub-headings of the kanji drawer's Character Structure.
 */
export const DashedNavLinkSections = ({
  sections,
  ...listProps
}: NavLinkListProps & { sections: NavLinkSection[] }) => (
  <>
    {sections.map((section) => (
      <section key={section.heading ?? "top"}>
        {section.heading && (
          <h3 className="pt-3 pb-1 pl-3 mb-2 text-sm font-bold text-left uppercase border-b border-dashed text-foreground/50">
            <NavSectionHeadingText section={section} />
          </h3>
        )}
        <NavSectionLinks links={section.links} {...listProps} />
      </section>
    ))}
  </>
);
