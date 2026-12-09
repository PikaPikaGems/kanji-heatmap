import { ExternalTextLink } from "@/components/common/ExternalTextLink";
import { LinksOutItems } from "@/components/common/LinksOutItems";

/**
 * The GitHub, Discord, X, Instagram and email icon links, centered in a row:
 * the same five, in the same order, as everywhere else.
 */
export const ContactIcons = () => (
  <div className="flex flex-wrap items-center justify-center gap-1.5">
    <LinksOutItems />
  </div>
);

/** An emoji and its link, kept together on one line. */
export const EmojiLink = ({
  emoji,
  href,
  text,
}: {
  emoji: string;
  href: string;
  text: string;
}) => (
  <span className="whitespace-nowrap">
    <span aria-hidden>{emoji}</span>{" "}
    <ExternalTextLink href={href} text={text} className="p-0" />
  </span>
);
