import { SearchType } from "@/lib/settings/settings";
import { TranslateType } from "./wanakana-adapter";

export const translateMap: Record<SearchType, TranslateType> = {
  keyword: "romaji",
  onyomi: "katakana",
  kunyomi: "hiragana",
  meanings: "romaji",
  readings: "hiragana",
  "multi-kanji": "none",
  similar: "none",
  radicals: "none",
  glyphs: "none",
  "scott-parts": "none",
  handwriting: "none",
  "handwriting-alt": "none",
  "handwriting-alt-2": "none",
};

/** The "meanings" placeholder while "Show Indonesian kanji meanings" is on. */
export const INDONESIAN_MEANINGS_PLACEHOLDER = "English / Indonesian";

// Short enough to fit a phone's search field (about 150px).
export const placeholderMap: Record<SearchType, string> = {
  keyword: "English keyword",
  onyomi: "シン (シン! = 常用)",
  kunyomi: "ある (ある! = 常用)",
  meanings: "Meaning, e.g. person",
  readings: "Any reading (add ! for official readings only)",
  "multi-kanji": "Paste kanji: 鼻詰まり",
  similar: "Paste one kanji",
  radicals: "Tap to pick radicals",
  glyphs: "Tap to pick glyphs",
  "scott-parts": "Tap to pick parts",
  handwriting: "Tap to draw (online)",
  "handwriting-alt": "Tap to draw",
  "handwriting-alt-2": "Tap to draw",
};

export const SEARCH_TYPE_OPTIONS: {
  value: SearchType;
  label: string;
}[] = [
  { value: "keyword", label: "Keyword" },
  { value: "meanings", label: "Meanings" },
  { value: "multi-kanji", label: "Multi-Kanji" },
  /*  { value: "handwriting", label: "Draw · Google" }, */ // Disable until we verify it doesn't violate TOS
  { value: "handwriting-alt-2", label: "Draw · DaKanji" },
  { value: "handwriting-alt", label: "Draw · Canvas" },
  { value: "radicals", label: "Radicals" },
  { value: "glyphs", label: "Glyphs ♥️" },
  { value: "readings", label: "Readings" },
  { value: "onyomi", label: "音読み" },
  { value: "kunyomi", label: "訓読み" },
  { value: "similar", label: "Similar Shapes" },
  { value: "scott-parts", label: "Parts (Scott)" },
];
