export const jpdbFn = (kanji: string) => `https://jpdb.io/kanji/${kanji}#a`;
export const kanshudoFn = (kanji: string) =>
  `https://www.kanshudo.com/kanji/${kanji}`;

export const jitenMoeFn = (kanji: string) => `https://jiten.moe/kanji/${kanji}`;
export const externalLinks: { name: string; url: (x: string) => string }[] = [
  {
    name: "Nadeshiko",
    url: (kanji: string) => `https://nadeshiko.co/en/kanji/${kanji}`,
  },
  {
    name: "Jiten.moe",
    url: jitenMoeFn,
  },
  { name: "JPDB.io", url: jpdbFn },
  {
    name: "Kanshudo",
    url: kanshudoFn,
  },
  {
    name: "WaniKani",
    url: (kanji: string) => `https://www.wanikani.com/kanji/${kanji}`,
  },
  {
    name: "Kanji Alive",
    url: (kanji: string) => `https://app.kanjialive.com/${kanji}`,
  },
  {
    name: "Hochanh",
    url: (kanji: string) => `https://hochanh.github.io/rtk/${kanji}/index.html`,
  },
  {
    name: "Jotoba",
    url: (kanji: string) => `https://jotoba.de/search/1/${kanji}?l=en-US`,
  },
  {
    name: "The Kanji Map",
    url: (kanji: string) => `https://thekanjimap.com/${kanji}`,
  },
  {
    name: "Nihongo Jouzu",
    url: (kanji: string) => `https://nihongojouzu.jp/kanji/${kanji}`,
  },
  {
    name: "Jisho",
    url: (kanji: string) => `https://jisho.org/search/${kanji}%20%23kanji`,
  },

  {
    name: "Kyou Benkyou",
    url: (kanji: string) => `https://www.kyoubenkyou.com/search/${kanji}`,
  },
  {
    name: "Kanjiverse",
    url: (kanji: string) => `https://app.kanjiverse.com/kanji/${kanji}`,
  },
  {
    name: "Lorenzi's Jisho",
    url: (kanji: string) => `https://jisho.hlorenzi.com/search/${kanji}%20%23k`,
  },
  {
    name: "KanjiKai",
    url: (kanji: string) => `https://kai.kanjiapi.dev/#!/${kanji}`,
  },
  {
    name: "Kanji Garden",
    url: (kanji: string) => `https://kanji.garden/kanji?kanji=${kanji}`,
  },
  {
    name: "Kakimashou",
    url: (kanji: string) =>
      `https://www.kakimashou.com/dictionary/character/${kanji}`,
  },
  {
    name: "Ichi Moe",
    url: (kanji: string) => `https://ichi.moe/cl/kanji/?q=${kanji}`,
  },
  {
    name: "JapanDict",
    url: (kanji: string) => `https://japandict.com/kanji/${kanji}`,
  },
  {
    name: "Jitenon",
    url: (kanji: string) => `https://jitenon.com/kanji/${kanji}`,
  },
  {
    name: "Takoboto",
    url: (kanji: string) => `https://takoboto.jp/?q=${kanji}`,
  },
  {
    name: "JLearn",
    url: (kanji: string) => `https://jlearn.net/search/${kanji}#kanji-results`,
  },
  {
    name: "Niai Mrahhal",
    url: (kanji: string) => `https://niai.mrahhal.net/similar?q=${kanji}`,
  },
  {
    name: "Kurumi Kanji Explosion",
    url: (kanji: string) => `https://kurumi.com/jp/kjbh/?k=${kanji}`,
  },
  {
    name: "Uchiwakekanji Explosion",
    url: (kanji: string) => `https://uchiwakekanji.github.io/jp/?k=${kanji}`,
  },
  {
    name: "Hanabira",
    url: (kanji: string) => `https://hanabira.org/kanji/${kanji}`,
  },
  {
    name: "Kana Mastery",
    url: (kanji: string) => `https://kanamastery.com/kanji/${kanji}`,
  },
  {
    name: "Romaji Desu",
    url: (kanji: string) => `https://www.romajidesu.com/kanji/${kanji}`,
  },
  {
    name: "Kanji Sense",
    url: (kanji: string) => `https://kanjisense.com/dict/${kanji}`,
  },
  {
    name: "Kanji Jump",
    url: (kanji: string) => `https://kanjijump.com/dict/${kanji}`,
  },
  {
    name: "Wiktionary",
    url: (kanji: string) => `https://en.wiktionary.org/wiki/${kanji}`,
  },
  {
    name: "Hanziyuan",
    url: (kanji: string) => `https://hanziyuan.net/#${kanji}`,
  },
  {
    name: "Nihongo Master",
    url: (kanji: string) =>
      `https://www.nihongomaster.com/japanese/dictionary/search?query=${kanji}`,
  },
  {
    name: "Tangorin",
    url: (kanji: string) => `https://tangorin.com/kanji?search=${kanji}`,
  },
  {
    name: "MichiKanji",
    url: (kanji: string) => `https://www.michikanji.com/kanji/${kanji}`,
  },
  {
    name: "Lingaku",
    url: (kanji: string) => `https://lingaku.com/jpn/dictionary/char/${kanji}`,
  },
  {
    name: "Joy-o-Kanji",
    url: (kanji: string) =>
      `https://www.joyokanji.com/character-home-page/${kanji}`,
  },
  {
    name: "Taigani",
    url: (kanji: string) =>
      `https://kanjivg.tagaini.net/viewer.html?kanji=${kanji}`,
  },
  {
    name: "Weblio",
    url: (kanji: string) => `https://www.weblio.jp/content/${kanji}`,
  },
  {
    name: "Mazii",
    url: (kanji: string) =>
      `https://mazii.net/en-US/search/kanji/jaen/${kanji}`,
  },
  {
    name: "JPDictionary",
    url: (kanji: string) => `https://jpdictionary.com/?kanji=${kanji}`,
  },
  {
    name: "TanoshiiJapanese",
    url: (kanji: string) =>
      `https://www.tanoshiijapanese.com/dictionary/kanji.cfm?k=${kanji}`,
  },
  {
    name: "KanjiKana",
    url: (kanji: string) => `https://kanjikana.com/en/kanji/${kanji}`,
  },
  {
    name: "Kanjipedia",
    url: (kanji: string) =>
      `https://www.kanjipedia.jp/search?k=${kanji}&kt=1&sk=leftHand`,
  },
  {
    name: "KanjiFlash",
    url: (kanji: string) => `https://kanjiflash.com/card/${kanji}`,
  },
  {
    name: "KanjiMap",
    url: (kanji: string) => `https://www.kanjimap.eu/kanji/${kanji}`,
  },
  {
    name: "Shirabe",
    url: (kanji: string) => `https://shirabe.org/en/kanji?q=${kanji}`,
  },
  {
    name: "Kotobank",
    url: (kanji: string) => `https://kotobank.jp/word/${kanji}`,
  },
  {
    name: "Immersion Kit",
    url: (kanji: string) =>
      `https://www.immersionkit.com/dictionary?keyword=${kanji}`,
  },
];

//www.ldoceonline.com/dictionary/見る
// https: //www.verbix.com/webverbix/japanese/miru

export const outLinks = {
  site: "https://kanjiheatmap.com",
  githubIssue: "https://github.com/PikaPikaGems/user-feedback/issues/2",
  githubContentIssue: "https://github.com/PikaPikaGems/user-feedback/issues/4",
  discord: "https://discord.gg/Ash8ZrGb4s",
  ririkku: `https://ririkku.com/?utm_source=kanjiheatmap`,
  twitter: "https://x.com/pikapikagemsJP",
  instagram: "https://www.instagram.com/pikapikagems/",
  email: "mailto:kanjiheatmap@pikapikagems.com",
  jpWordRanks:
    "https://pikapikagems.github.io/japanese-word-ranks/?utm_source=kanjiheatmap",
};

export const otherOutLinks = {
  webSpeechApi:
    "https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis",
  jmdictFurigana: "https://github.com/Doublevil/JmdictFurigana",
  /** Contributed the Indonesian kanji meanings and word glosses (kanji-heatmap-data PRs #29, #30). */
  indonesianMeaningsContributor: "https://github.com/ditog37",
  dakanji: "https://github.com/dariyooo/DaKanji-Single-Kanji-Recognition",
  googleHandwriting:
    "https://www.google.com/inputtools/services/features/handwriting.html",
  kanjiCanvas: "https://github.com/asdfjkl/kanjicanvas",
  jlpt: "https://jlpt.jp",
  wallerJlpt: "https://www.tanos.co.uk/jlpt/",
  jpWordRanksAbout: "https://pikapikagems.github.io/japanese-word-ranks/about/",
  kanjidistVisualiser:
    "https://github.com/lennart-finke/kanjidist-visualiser/blob/master/data/dkanjistat.json",
  yenckenKanjiConfusion: "https://lars.yencken.org/datasets/kanji-confusion/",
  kanjium:
    "https://github.com/mifunetoshiro/kanjium/blob/master/data/source_files/kanjidict.txt",
  /** Source of the nanori in the kanji drawer's General section. */
  kanjidic2: "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project",
  /** Orders the nanori: how many of its names use each one. */
  jmnedict: "https://www.edrdg.org/enamdict/enamdict_doc.html",
  edrdgLicence: "https://www.edrdg.org/edrdg/licence.html",
  lorenziJishoOpen:
    "https://raw.githubusercontent.com/hlorenzi/jisho-open/main/backend/src/data/kanji_structural_category.ts",
  yagaysKanjiVgRadical:
    "https://github.com/yagays/kanjivg-radical/blob/master/data/kanji2radical.json",
  scottKanjiBakuhatsu:
    "https://github.com/ScottOglesby/kanji-bakuhatsu/blob/master/raw/kanji-composition-map.txt",
  topoKanji: "https://github.com/scriptin/topokanji",
  sphmnNihongo: "https://github.com/sph-mn/nihongo",
  ankiDeck1564742924: "https://ankiweb.net/shared/info/1564742924",
  ankiDeck779483253: "https://ankiweb.net/shared/info/779483253",
  ankiDeck2106223612: "https://ankiweb.net/shared/info/2106223612",
  ankiDeck1468618470: "https://ankiweb.net/shared/info/1468618470",
  kanjiMasteryBlog: "https://kanjimastery.blogspot.com/",
};

export const similarKanjiSourceLinks = [
  {
    text: "lennart-finke/kanjidist-visualiser",
    url: otherOutLinks.kanjidistVisualiser,
  },
  {
    text: "Yencken, Lars (2010) Orthographic support for passing the reading hurdle in Japanese. PhD Thesis, University of Melbourne, Melbourne, Australia",
    url: otherOutLinks.yenckenKanjiConfusion,
  },
];

export const structureSourceLinks = [
  {
    text: "mifunetoshiro/kanjium",
    url: otherOutLinks.kanjium,
  },
  {
    text: "hlorenzi/jisho-open",
    url: otherOutLinks.lorenziJishoOpen,
  },
  {
    text: "yagays/kanjivg-radical",
    url: otherOutLinks.yagaysKanjiVgRadical,
  },
  {
    text: "ScottOglesby/kanji-bakuhatsu",
    url: otherOutLinks.scottKanjiBakuhatsu,
  },
  {
    text: "scriptin/topokanji",
    url: otherOutLinks.topoKanji,
  },
];

export const sampleVocabSourceLinks = [
  {
    text: "JP Word Ranks Lookup",
    url: otherOutLinks.jpWordRanksAbout,
  },
];

export const vocabExternalLinksCore = [
  {
    name: "Nadeshiko",
    url: (word: string) => `https://nadeshiko.co/search/${word}`,
  },
  {
    name: "Immersion Kit",
    url: (word: string) =>
      `https://www.immersionkit.com/dictionary?keyword=${word}`,
  },
  {
    name: "Jiten.moe",

    url: (word: string) => `https://jiten.moe/parse?text=${word}&parsed=true`,
  },
  {
    name: "JPDB.io",
    url: (word: string) => `https://jpdb.io/search?q=${word}&lang=english#a`,
  },
  {
    name: "Kanshudo",
    url: (word: string) => `https://www.kanshudo.com/word/${word}`,
  },

  {
    name: "JP Word Ranks",
    url: (word: string) =>
      `https://pikapikagems.github.io/japanese-word-ranks/word/?w=${word}`,
  },
];

export const vocabExternalLinks = [
  ...vocabExternalLinksCore,
  {
    name: "Jisho.org",
    url: (word: string) => `https://jisho.org/search/${word}%20%23words`,
  },
  {
    name: "Jotoba",
    url: (word: string) => `https://jotoba.de/search/0/${word}?l=en-US`,
  },
  {
    name: "JLearn",
    url: (word: string) => `https://jlearn.net/dictionary/${word}`,
  },
  {
    name: "Takoboto",
    url: (word: string) => `https://takoboto.jp/?q=${word}`,
  },
  {
    name: "Tatoeba",
    url: (word: string) =>
      `https://tatoeba.org/en/sentences/search?from=jpn&query=${word}&to=eng`,
  },
  {
    name: "Ichi Moe",
    url: (word: string) => `https://ichi.moe/cl/word/?q=${word}`,
  },
  {
    name: "Shirabe",
    url: (word: string) => `https://shirabe.org/en/word/${word}`,
  },
  {
    name: "Kotobank",
    url: (word: string) => `https://kotobank.jp/word/${word}`,
  },
  {
    name: "Kakimashou",
    url: (word: string) => `https://www.kakimashou.com/dictionary/word/${word}`,
  },
  {
    name: "Sentence Search",
    url: (word: string) => `https://sentencesearch.neocities.org/#${word}`,
  },
  {
    name: "Furigana.info",
    url: (word: string) => `https://furigana.info/w/${word}`,
  },
];
