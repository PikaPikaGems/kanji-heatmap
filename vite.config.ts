import { createHash } from "crypto";
import fs from "fs";
import path from "path";
import {
  defineConfig,
  searchForWorkspaceRoot,
  UserConfig,
  Plugin,
  type Connect,
} from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";
import { visualizer } from "rollup-plugin-visualizer";
import { TemplateType } from "rollup-plugin-visualizer/dist/plugin/template-types";

// Copies ref-patterns.js out of node_modules into public/js/ so Rollup never
// bundles it (removing the 6.4 MB chunk warning). It's still lazy-loaded at
// runtime via a <script> tag and cached by the service worker.
const REF_PATTERNS_SRC = path.resolve(
  __dirname,
  "node_modules/kanjicanvas/docs/resources/javascript/ref-patterns.js"
);
const REF_PATTERNS_DEST_DIR = path.resolve(__dirname, "public/js");
const REF_PATTERNS_DEST = path.join(REF_PATTERNS_DEST_DIR, "ref-patterns.js");

// The engine itself is bundled rather than copied, so Rollup has to resolve it.
const KANJI_CANVAS_ID = "kanjicanvas/docs/resources/javascript/kanji-canvas.js";
const KANJI_CANVAS_SRC = path.resolve(
  __dirname,
  "node_modules",
  KANJI_CANVAS_ID
);
const KANJI_CANVAS_STUB = "\0kanjicanvas-not-installed";
const kanjiCanvasInstalled = () => fs.existsSync(KANJI_CANVAS_SRC);

// kanjicanvas is an optional dependency: it has no npm release, so it installs
// from a GitHub tarball, which some sandboxed environments cannot reach. Its
// absence must not break `pnpm install`, `pnpm test` or a dev server — only the
// on-device handwriting backend, which the UI already treats as one of several
// choices. A deployable build is a different matter: shipping without it would
// silently drop the feature, so CI fails loudly instead.
const copyRefPatterns = (): void => {
  if (!fs.existsSync(REF_PATTERNS_SRC)) {
    const message =
      "kanjicanvas is not installed, so public/js/ref-patterns.js cannot be " +
      "written. The kanjicanvas handwriting backend will be unavailable.";
    if (process.env.CI) {
      throw new Error(
        `${message} Refusing to produce a deployable build without it.`
      );
    }
    console.warn(`\n[kanjicanvas-ref-patterns] ${message}\n`);
    return;
  }

  if (!fs.existsSync(REF_PATTERNS_DEST_DIR))
    fs.mkdirSync(REF_PATTERNS_DEST_DIR, { recursive: true });
  fs.copyFileSync(REF_PATTERNS_SRC, REF_PATTERNS_DEST);
};

// yomiage's voice files include `.gz` parts that it unpacks itself and checks
// against its manifest. Vite's static server sends those with
// `Content-Encoding: gzip`, so the browser unpacks them first and yomiage sees
// the wrong size ("larger than the manifest says"). Serve them as plain bytes.
const YOMIAGE_PUBLIC_DIR = path.resolve(__dirname, "public/yomiage");

const yomiageRawGzMiddleware: Connect.NextHandleFunction = (req, res, next) => {
  const match = req.url?.match(/^\/yomiage\/([^/?]+\.gz)(\?|$)/);
  if (!match) return next();
  const file = path.join(YOMIAGE_PUBLIC_DIR, decodeURIComponent(match[1]));
  if (path.dirname(file) !== YOMIAGE_PUBLIC_DIR || !fs.existsSync(file)) {
    return next();
  }
  const bytes = fs.readFileSync(file);
  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader("Content-Length", bytes.length);
  res.end(bytes);
};

const yomiageFilesPlugin: Plugin = {
  name: "yomiage-raw-gz",
  configureServer(server) {
    server.middlewares.use(yomiageRawGzMiddleware);
  },
  configurePreviewServer(server) {
    server.middlewares.use(yomiageRawGzMiddleware);
  },
};

const kanjiCanvasRefPatternsPlugin: Plugin = {
  name: "kanjicanvas-ref-patterns",
  // `pre`, so resolveId sees the bare specifier. Vite's own resolver would
  // otherwise turn it into an absolute path first and then fail to read it.
  enforce: "pre",
  configureServer: copyRefPatterns,
  buildStart: copyRefPatterns,

  // With the package absent, stub the bundled import so the build still
  // completes. The stub throws when the module is evaluated, which is on the
  // dynamic import inside kanjicanvas-adapter — a path that already resets its
  // memo and rethrows, so the handwriting UI falls back exactly as it does for
  // any other engine load failure.
  resolveId(id) {
    // Matches the bare specifier and the absolute path, since dependency
    // pre-bundling may have resolved it before this hook runs.
    const isKanjiCanvas =
      id === KANJI_CANVAS_ID ||
      id.replace(/\\/g, "/").endsWith(KANJI_CANVAS_ID);
    return isKanjiCanvas && !kanjiCanvasInstalled() ? KANJI_CANVAS_STUB : null;
  },
  load(id) {
    return id === KANJI_CANVAS_STUB
      ? 'throw new Error("kanjicanvas is not installed in this build");'
      : null;
  },
};

// The study engine (accounts, sync, review piles) is optional and is not an
// npm dependency. KH_STUDY_ENGINE_ENTRY points at a built experimental-engine
// `dist` directory; otherwise the one scripts/fetch-study-engine.mjs builds
// into .study-engine/ is used when present (deploys with
// KH_STUDY_ENGINE_TOKEN). Without either, `kh-study-engine` and
// `kh-study-engine/mock` resolve to a stub and the app runs with accounts
// unavailable.
const FETCHED_STUDY_ENGINE_DIST = path.resolve(__dirname, ".study-engine/dist");
const STUDY_ENGINE_DIST = process.env.KH_STUDY_ENGINE_ENTRY
  ? path.resolve(process.env.KH_STUDY_ENGINE_ENTRY)
  : fs.existsSync(path.join(FETCHED_STUDY_ENGINE_DIST, "engine/index.js"))
    ? FETCHED_STUDY_ENGINE_DIST
    : null;
const STUDY_ENGINE_STUB = path.resolve(
  __dirname,
  "src/lib/engine/not-included.ts"
);
const STUDY_ENGINE_FILES: Record<string, string> = {
  "kh-study-engine": "engine/index.js",
  "kh-study-engine/mock": "mock/index.js",
};

const studyEnginePlugin: Plugin = {
  name: "kh-study-engine",
  enforce: "pre",
  resolveId(id) {
    const file = STUDY_ENGINE_FILES[id];
    if (!file) return null;
    return STUDY_ENGINE_DIST
      ? path.join(STUDY_ENGINE_DIST, file)
      : STUDY_ENGINE_STUB;
  },
};

/** CDN origin from `VITE_ENV_ASSET_URL` (Cloudflare Pages build secret). */
const ASSETS_ORIGIN = (process.env.VITE_ENV_ASSET_URL ?? "").replace(/\/$/, "");

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Content hash of each core data file in public/json/v2, by file name. The app
// asks for kanji_main.json?v=<hash> (src/lib/assets-paths.ts), so a build only
// ever reads the data it was built with, and the service worker can keep those
// URLs for good: a changed file gets a new URL. Computed when Vite starts, so
// nothing has to be regenerated by hand after copying new data in.
const JSON_V2_DIR = path.resolve(__dirname, "public/json/v2");
const jsonV2Versions = (): Record<string, string> =>
  Object.fromEntries(
    fs
      .readdirSync(JSON_V2_DIR)
      .filter((file) => file.endsWith(".json"))
      .sort()
      .map((file) => [
        file,
        createHash("sha256")
          .update(fs.readFileSync(path.join(JSON_V2_DIR, file)))
          .digest("hex")
          .slice(0, 10),
      ])
  );

// The service worker's CacheStorage, for the plugin below that is serialized
// into it: this config is type-checked without the DOM types.
type ServiceWorkerCaches = {
  open: (name: string) => Promise<{
    matchAll: (
      request: Request,
      options: { ignoreSearch: boolean }
    ) => Promise<Response[]>;
  }>;
};

const pwaConfig = {
  // registerType: 'prompt' <-- if we want to ensure user updates
  registerType: "autoUpdate" as const,
  includeAssets: [
    "favicon.io",
    "img/icon512_maskable",
    "img/icon512_rounded.png",
  ],
  manifest: {
    name: "Kanji Heatmap",
    short_name: "KanjiHeatmap",
    orientation: "any" as const,
    display: "standalone" as const,
    lang: "en-US" as const,
    description: "Learn 2,000+ Japanese Kanji fast—the fun, smart way",
    start_url: ".",
    theme_color: "#1d4ed8",
    background_color: "#000000",
    icons: [
      {
        purpose: "maskable",
        sizes: "512x512",
        src: "img/v3/app-icon-maskable-512x512.png",
        type: "image/png",
      },
      {
        purpose: "maskable",
        sizes: "192x192",
        src: "img/v3/app-icon-maskable-192x192.png",
        type: "image/png",
      },
      {
        purpose: "any",
        sizes: "512x512",
        src: "img/v3/app-icon-512x512.png",
        type: "image/png",
      },
      {
        purpose: "any",
        sizes: "192x192",
        src: "img/v3/app-icon-192x192.png",
        type: "image/png",
      },
    ],
  },

  workbox: {
    globPatterns: ["**/*.{js,css,html}"],
    // The kanjicanvas reference patterns are a ~6.4MB lazy chunk only needed for
    // "Handwriting Alt". Too big to precache (and wasteful to ship to everyone),
    // so exclude it from precache and cache it at runtime on first use instead.
    // Same for DaKanji onnx assets (~2MB) used by "Handwriting Alt 2".
    // The AI voice files (~65 MB) are opt-in: yomiage downloads them itself
    // and keeps them in IndexedDB, so the service worker must not touch them.
    // Dexie is optional: fetch it only when an enabled AI tool opens its database.
    globIgnores: [
      "**/ref-patterns.js",
      "**/onnx/**",
      "**/yomiage/**",
      "**/ai-dexie-*.js",
    ],
    runtimeCaching: [
      {
        urlPattern: /\/assets\/ai-dexie-[^/]+\.js$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "ai-dexie-library-cache",
          expiration: { maxEntries: 2, maxAgeSeconds: 365 * 24 * 60 * 60 },
          cacheableResponse: { statuses: [200] },
        },
      },
      // **********************
      // KANJICANVAS reference patterns (lazy, on-device handwriting recognition)
      // **********************
      {
        urlPattern: /\/js\/ref-patterns\.js$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "kanjicanvas-patterns-cache",
          expiration: {
            maxEntries: 2,
            maxAgeSeconds: 365 * 24 * 60 * 60, // One year
          },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      // **********************
      // DAKANJI ONNX model + labels (lazy, Handwriting Alt 2)
      // **********************
      {
        urlPattern: /\/onnx\/.*/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "dakanji-onnx-cache",
          expiration: {
            maxEntries: 10,
            maxAgeSeconds: 365 * 24 * 60 * 60, // One year
          },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      // **********************
      // ORT wasm emitted by Vite as a hashed /assets/*.wasm chunk
      // **********************
      {
        urlPattern: /\/assets\/.*\.wasm$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "dakanji-ort-wasm-cache",
          expiration: {
            maxEntries: 4,
            maxAgeSeconds: 365 * 24 * 60 * 60, // One year
          },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      // **********************
      // JISHO API (proxied via Cloudflare Pages Function)
      // **********************
      {
        urlPattern: /\/api\/jisho(\?.*)?$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "jisho-api-cache",
          expiration: {
            maxEntries: 200,
            maxAgeSeconds: 7 * 24 * 60 * 60, // 1 week
          },
        },
      },
      // **********************
      // JOTOBA API (proxied via Cloudflare Pages Function)
      // **********************
      {
        urlPattern: /\/api\/jotoba(\?.*)?$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "jotoba-api-cache",
          expiration: {
            maxEntries: 200,
            maxAgeSeconds: 7 * 24 * 60 * 60, // 1 week
          },
        },
      },
      // **********************
      // KANJIAPI (proxied via Cloudflare Pages Function, trimmed per word)
      // **********************
      {
        urlPattern: /\/api\/kanjiapi(\?.*)?$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "kanjiapi-api-cache",
          expiration: {
            maxEntries: 200,
            maxAgeSeconds: 7 * 24 * 60 * 60, // 1 week
          },
        },
      },
      // **********************
      // FONTS
      // **********************
      {
        urlPattern: /\/(assets|font)\/.*\.(woff2|woff)$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "kanji-heatmap-fonts",
          expiration: { maxEntries: 40, maxAgeSeconds: 365 * 24 * 60 * 60 },
        },
      },
      // **********************
      // KANJI DATA JSON FILES from public folder
      // **********************
      /*
      Not precached: the precache only holds the JS, CSS and HTML. A first
      visit that goes offline before the data has loaded has no kanji data;
      after one online visit, the data works offline.

      Separate rules (katakana and fill-the-kanji have their own, below)
      because these are different populations sharing one LRU otherwise: 20
      core data files against 200 speed-katakana challenge sets. A single
      cache capped at 50 entries meant playing a few rounds of speed katakana
      could evict kanji_main.json — the file the whole app waits on at startup
      — and a first-time offline visit would then have nothing. Separate
      caches cannot evict each other.
      */
      {
        // Core kanji data, public/json/v2. The app asks for
        // <file>.json?v=<content hash> (src/lib/assets-paths.ts, hashes from
        // jsonV2Versions above), so a URL's content never changes: CacheFirst
        // with no age limit. A changed file is a new URL, fetched once; the
        // old one waits for maxEntries to evict it (~2× the 20 files).
        // `(\?.*)?$`: Workbox matches the whole URL, query included.
        urlPattern: /\/json\/(?!katakana\/|fill-the-kanji\/).*\.json(\?.*)?$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "kanji-heatmap-json-cache",
          expiration: {
            maxEntries: 50,
          },
          plugins: [
            {
              // Offline, a build can ask for a version that was never cached
              // (the service worker updated, the data did not). Serve the
              // newest cached copy of that file, any version, rather than no
              // data. Serialized into the service worker, so it may only use
              // its own arguments and globals.
              handlerDidError: async ({ request }: { request: Request }) => {
                const cache = await (
                  globalThis as unknown as { caches: ServiceWorkerCaches }
                ).caches.open("kanji-heatmap-json-cache");
                const copies = await cache.matchAll(request, {
                  ignoreSearch: true,
                });
                return copies[copies.length - 1];
              },
            },
          ],
        },
      },
      {
        // Speed-katakana challenge sets: 200 small files, and a player only ever
        // revisits a handful, so this is the one that should be evicting.
        urlPattern: /\/json\/katakana\/.*\.json$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "kanji-heatmap-katakana-cache",
          expiration: {
            maxEntries: 230,
            maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
          },
        },
      },
      {
        // Fill-the-kanji challenge sets: each set is split into chunk files
        // of 10 rounds = one level (~190 files, ~35 KB each; roundsPerChunk
        // in src/lib/fill-the-kanji/chunking.json). Kept out of the core
        // cache for the same eviction reason as katakana. CacheFirst with no
        // age limit, so a downloaded set keeps working offline indefinitely.
        // Changed chunks still get fetched: the app requests
        // <set>/<chunk>.json?v=<content hash> (see fillTheKanjiChunkUrl),
        // hence `(\?.*)?$`: Workbox matches the whole URL, query included.
        // Downloading a set deletes its old versions (preloadFillTheKanjiSet);
        // maxEntries evicts the rest.
        urlPattern: /\/json\/fill-the-kanji\/.*\.json(\?.*)?$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "kanji-heatmap-fill-the-kanji-cache",
          expiration: {
            // ~2× the chunk count, so old versions can wait to be evicted.
            maxEntries: 400,
          },
        },
      },
      {
        // Parts graph data: one small file per kanji (2,426, under 1 KB
        // each), fetched when the parts graph opens. Its own cache, like
        // the sets above, so it never evicts the core data.
        urlPattern: /\/glyph-graph\/[0-9a-f]+\.json$/i,
        handler: "StaleWhileRevalidate" as const,
        options: {
          cacheName: "kanji-glyph-graph-cache",
          expiration: {
            maxEntries: 3000,
            maxAgeSeconds: 365 * 24 * 60 * 60, // One year
          },
        },
      },
      // **********************
      // DOCS MARKDOWN from public folder (same caching trade-off as JSON)
      // **********************
      {
        urlPattern: /\/md\/.*\.md$/i,
        handler: "StaleWhileRevalidate" as const,
        options: {
          cacheName: "kanji-heatmap-md-cache",
          expiration: {
            maxEntries: 10,
            maxAgeSeconds: 7 * 24 * 60 * 60, // 1 week
          },
        },
      },
      // **********************
      // Cache KANJI SAMPLE + TEXTBOOK VOCABULARY from external source
      // (KANJI_VOCAB and TEXT_BOOK_VOCAB in src/lib/assets-paths.ts). Any
      // version matches, so bumping a version there needs no change here;
      // the old version's pages age out through maxEntries. Pages are
      // ~1–2 KB each; 6000 entries fits both sets (~2,650 textbook + ~3,060
      // common pages), so a full cache is roughly 6–12 MB.
      // **********************
      ...(ASSETS_ORIGIN
        ? [
            {
              urlPattern: new RegExp(
                `^${escapeRegExp(ASSETS_ORIGIN)}/kanji-(common|textbook)-words/v\\d+/`
              ),
              handler: "CacheFirst" as const,
              options: {
                cacheName: "kanji-vocabulary-cache",
                expiration: {
                  maxEntries: 6000,
                  maxAgeSeconds: 365 * 24 * 60 * 60, // One year
                },
                fetchOptions: {
                  mode: "cors" as const,
                  credentials: "omit" as const,
                },
              },
            },
          ]
        : []),

      // **********************
      // Cache KANJI SVG — local files (public/svg/, the ~2426 shipped
      // kanji, from kanji-glyph-graph) plus the CDN fallback for everything
      // else (e.g. 唸), sharing one cache so clearKanjiSvgCache() covers both.
      // **********************
      ...(ASSETS_ORIGIN
        ? [
            {
              urlPattern: new RegExp(
                `^${escapeRegExp(ASSETS_ORIGIN)}/kanji/.*\\.svg(\\?.*)?$`,
                "i"
              ),
              handler: "CacheFirst" as const,
              options: {
                cacheName: "kanji-svg-cache",
                expiration: {
                  maxEntries: 3000,
                  maxAgeSeconds: 365 * 24 * 60 * 60, // One year
                },
                fetchOptions: {
                  mode: "cors" as const,
                  credentials: "omit" as const,
                },
              },
            },
          ]
        : []),
      {
        urlPattern: /\/svg\/.*\.svg$/i,
        handler: "CacheFirst" as const,
        options: {
          cacheName: "kanji-svg-cache",
          expiration: {
            maxEntries: 3000,
            maxAgeSeconds: 365 * 24 * 60 * 60, // One year
          },
          fetchOptions: {
            mode: "cors" as const, // Enable cross-origin requests
            credentials: "omit" as const, // No credentials for cross-origin
          },
        },
      },
    ],
  },
};

const visualizer_templates: TemplateType[] = [
  "sunburst",
  "treemap",
  "network",
  "list",
  "flamegraph",
] as const;

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [
    studyEnginePlugin,
    kanjiCanvasRefPatternsPlugin,
    yomiageFilesPlugin,
    process.env.CF_PAGES
      ? null
      : cloudflare({
          // Cloudflare Pages serves index.html for unknown paths (no 404.html
          // in dist), so /dashboard etc. load on a full page load. The plugin's
          // dev emulation 404s them unless told this is a single-page app.
          config: {
            assets: { not_found_handling: "single-page-application" },
          },
        }),
    react(),
    VitePWA(pwaConfig),
    process.env.ANALYZE
      ? visualizer({
          filename: "stats.html",
          open: true,
          template: visualizer_templates.includes(
            process.env.ANALYZE_TEMPLATE as TemplateType
          )
            ? (process.env.ANALYZE_TEMPLATE as TemplateType)
            : "sunburst", //  sunburst, treemap, network, raw-data, list, flamegraph
          // sourcemap: true
          // gzipSize: true,
        })
      : null,
  ] as UserConfig["plugins"],
  define: {
    __BUILD_TIMESTAMP__: JSON.stringify(String(Date.now())),
    __STUDY_ENGINE_INCLUDED__: JSON.stringify(STUDY_ENGINE_DIST !== null),
    __JSON_V2_VERSIONS__: JSON.stringify(jsonV2Versions()),
  },
  build: {
    target: "esnext", // Needed for module workers
    assetsInlineLimit: 0, // keep the ~13MB ORT wasm as a separate file
    rollupOptions: {
      output: {
        // Keep the app entry lean by isolating large, cache-friendly vendor groups.
        manualChunks(id) {
          // Shared CommonJS helpers must stay eager; placing them in the optional
          // Dexie chunk would make React import Dexie on every page load.
          if (id.includes("commonjsHelpers")) return "react-vendor";

          if (!id.includes("node_modules")) {
            return;
          }

          if (id.includes("/dexie/") || id.includes("/.pnpm/dexie@")) {
            return "ai-dexie";
          }

          if (
            id.includes("/.pnpm/react@") ||
            id.includes("/.pnpm/react-dom@") ||
            id.includes("/.pnpm/scheduler@") ||
            id.includes("/node_modules/react/") ||
            id.includes("/node_modules/react-dom/") ||
            id.includes("/node_modules/scheduler/")
          ) {
            return "react-vendor";
          }

          if (id.includes("@radix-ui")) {
            return "radix-ui";
          }

          if (id.includes("lucide-react")) {
            return "lucide";
          }

          if (id.includes("/vaul")) {
            return "vaul";
          }

          if (id.includes("wanakana")) {
            return "wanakana";
          }

          if (id.includes("/cmdk")) {
            return "cmdk";
          }
        },
      },
    },
  },
  assetsInclude: ["**/*.wasm"],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // kanjicanvas is installed straight from GitHub and ships no package.json,
      // so bare deep imports won't resolve during the production (Rollup) build.
      // Point the specifier at the installed package dir explicitly.
      kanjicanvas: path.resolve(__dirname, "./node_modules/kanjicanvas"),
    },
    // The engine's dist imports these bare; resolve them from this app so an
    // engine directory without its own node_modules still builds.
    dedupe: ["dexie", "ts-fsrs", "engine-contract"],
  },
  server: STUDY_ENGINE_DIST
    ? {
        fs: {
          allow: [searchForWorkspaceRoot(process.cwd()), STUDY_ENGINE_DIST],
        },
      }
    : undefined,
}));
