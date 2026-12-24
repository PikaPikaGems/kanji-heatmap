import { Link } from "@/components/dependent/routing";
import { useLocation } from "@/components/dependent/routing/router-hooks";
import { floatingIslandNavLinks } from "@/lib/pages/nav-links";
import { cn } from "@/lib/utils";
import { ISLAND_ITEM_CN, IslandFrame } from "./IslandFrame";

const islandHrefs = new Set(floatingIslandNavLinks.map((link) => link.href));

export const FloatingIsland = () => {
  const [location] = useLocation();

  if (!islandHrefs.has(location)) {
    return null;
  }

  const activeIndex = floatingIslandNavLinks.findIndex(
    (link) => link.href === location
  );

  return (
    <IslandFrame label="Primary">
      <div className="absolute inset-1 pointer-events-none">
        <div
          aria-hidden="true"
          className={cn(
            "h-full w-1/3 rounded-full",
            "background-theme-color-with-opacity-100",
            "border-2 border-b-[4px] border-theme-color-darker",
            "transition-transform duration-300 ease-out"
          )}
          style={{
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
      </div>
      {floatingIslandNavLinks.map((link) => {
        const isActive = link.href === location;
        const Icon = link.Icon;

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-label={link.title}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              ISLAND_ITEM_CN,
              "w-9",
              isActive
                ? "text-white"
                : "text-muted-foreground hover:text-foreground hover:brightness-105"
            )}
          >
            <Icon className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
          </Link>
        );
      })}
    </IslandFrame>
  );
};
