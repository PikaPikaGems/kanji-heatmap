import { kanjiSvgCode } from "@/lib/kanji-svg-url";

/**
 * Stock dmak fetches the SVG itself, and crashes when it has no `kvg:{code}`
 * root: it calls getElementById, gets null, then immediately reads
 * `.childNodes`.
 *
 * Replaces window.DmakLoader with one that reads the SVG text KanjiDMAK has
 * already fetched, so the file is requested once and dmak draws right away,
 * while its element is still on the page.
 */

type StrokePath = {
  path: string | null;
  groups: (string | null)[];
  text?: { value: string | null; x: string; y: string };
};

function parseSvg(svg: string, code: string): StrokePath[] {
  const data: StrokePath[] = [];
  const dom = new DOMParser().parseFromString(svg, "application/xml");
  const texts = dom.querySelectorAll("text");
  const groups: (string | null)[] = [];

  const rootElement = dom.getElementById(`kvg:${code}`);
  if (!rootElement) {
    console.warn(`Element kvg:${code} not found in SVG`);
    return data;
  }

  const parse = (element: Element) => {
    const children = element.childNodes;
    for (let i = 0; i < children.length; i++) {
      const child = children[i] as Element;
      if (child.tagName === "g") {
        groups.push(child.getAttribute("id"));
        parse(child);
        groups.splice(groups.indexOf(child.getAttribute("id")), 1);
      } else if (child.tagName === "path") {
        data.push({
          path: child.getAttribute("d"),
          groups: groups.slice(0),
        });
      }
    }
  };

  parse(rootElement);

  for (let i = 0; i < texts.length; i++) {
    if (!data[i]) continue;
    const transform = texts[i].getAttribute("transform") ?? "";
    const parts = transform.split(" ");
    data[i].text = {
      value: texts[i].textContent,
      x: parts[4] ?? "0",
      y: (parts[5] ?? "0").replace(")", ""),
    };
  }

  return data;
}

/** dmak creates it with its `uri` option, which holds the SVG text here. */
class SvgTextDmakLoader {
  svg: string;

  constructor(svg: string) {
    this.svg = svg;
  }

  load(kanji: string, callback: (paths: StrokePath[][]) => void) {
    callback([parseSvg(this.svg, kanjiSvgCode(kanji))]);
  }
}

export function installSafeDmakLoader() {
  (window as unknown as { DmakLoader: typeof SvgTextDmakLoader }).DmakLoader =
    SvgTextDmakLoader;
}
