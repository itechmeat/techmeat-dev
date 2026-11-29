// @ts-check
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "astro/config";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import solid from "@astrojs/solid-js";
import sitemap from "@astrojs/sitemap";
import AstroPWA from "@vite-pwa/astro";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import rehypeExternalLinks from "rehype-external-links";

/**
 * Coerce a frontmatter value the way the content schema (`z.coerce.date()`) does.
 * @param {unknown} value
 * @returns {Date | null}
 */
function toDate(value) {
  if (value == null || value === "") return null;
  const date = value instanceof Date ? value : new Date(/** @type {string | number} */ (value));
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Read what the sitemap needs from a post file. The frontmatter goes through
 * the same parser Astro's content loader uses, so dates and tags mean here
 * exactly what they mean on the page. Returns null for drafts and for posts
 * without a valid date; `updatedDate` wins over `pubDate`.
 * @param {string} raw
 * @returns {{ date: Date; tags: string[] } | null}
 */
export function parsePostFrontmatterForSitemap(raw) {
  /** @type {Record<string, unknown>} */
  let fm;
  try {
    fm = parseFrontmatter(raw).frontmatter;
  } catch {
    return null;
  }
  if (fm.draft === true) return null;

  const date = toDate(fm.updatedDate) ?? toDate(fm.pubDate);
  if (!date) return null;

  const tags = Array.isArray(fm.tags)
    ? fm.tags.filter((tag) => typeof tag === "string" && tag !== "")
    : [];
  return { date, tags };
}

/**
 * Exclude only the real utility/error pages from the sitemap:
 * /404/, /404.html, /<locale>/404/, /offline/, /offline.html.
 * @param {string} page
 * @returns {boolean}
 */
export function shouldIncludeInSitemap(page) {
  const { pathname } = new URL(page);
  if (
    pathname === "/404" ||
    pathname === "/404/" ||
    pathname === "/404.html" ||
    pathname === "/offline" ||
    pathname === "/offline/" ||
    pathname === "/offline.html"
  ) {
    return false;
  }
  if (/^\/(?:es|fr|de|pt|ru|sr|tr|ar|hi|zh|bn)\/404\/?$/.test(pathname)) {
    return false;
  }
  return true;
}

/**
 * Build a map of URL pathname -> true content lastmod ISO date from post
 * frontmatter so sitemap <lastmod> reflects real publication/update dates
 * rather than build time.
 */
function buildSitemapLastmodMap() {
  const postsRoot = join(process.cwd(), "src", "content", "posts");
  /** @type {Map<string, Date>} */
  const dates = new Map();
  /** @type {Map<string, Date>} */
  const localeLatest = new Map();
  /** @type {Map<string, Date>} */
  const tagLatest = new Map();

  /**
   * @param {Map<string, Date>} map
   * @param {string} key
   * @param {Date} date
   */
  const updateMax = (map, key, date) => {
    const prev = map.get(key);
    if (!prev || date > prev) map.set(key, date);
  };

  for (const slug of readdirSync(postsRoot)) {
    const dir = join(postsRoot, slug);
    let files;
    try {
      files = readdirSync(dir);
    } catch {
      continue;
    }
    for (const file of files) {
      const m = file.match(/^index\.([a-z]{2})\.md$/);
      if (!m) continue;
      const locale = m[1];
      const raw = readFileSync(join(dir, file), "utf8");
      const parsed = parsePostFrontmatterForSitemap(raw);
      if (!parsed) continue;
      const { date, tags } = parsed;

      const prefix = locale === "en" ? "" : `/${locale}`;
      dates.set(`${prefix}/posts/${slug}/`, date);
      updateMax(localeLatest, locale, date);

      for (const tag of tags) {
        updateMax(tagLatest, `${prefix}/tags/${encodeURIComponent(tag)}/`, date);
      }
    }
  }

  for (const [locale, date] of localeLatest) {
    const prefix = locale === "en" ? "" : `/${locale}`;
    dates.set(`${prefix}/`, date);
    dates.set(`${prefix}/posts/`, date);
    dates.set(`${prefix}/tags/`, date);
  }
  for (const [path, date] of tagLatest) {
    dates.set(path, date);
  }
  return dates;
}

const sitemapLastmodMap = buildSitemapLastmodMap();

/**
 * Rehype plugin that sets accurate responsive sizes on Markdown images and
 * marks a lead image (inside one of the first two element children of the
 * document root) eager + high-priority so hero LCP images are not lazy-loaded,
 * while below-the-fold images keep default lazy loading.
 */
function rehypeOptimizePostImages() {
  /** @param {any} tree */
  return (tree) => {
    let seenLeadImg = false;
    /**
     * @param {any} node
     * @param {boolean} allowEager
     */
    const visit = (node, allowEager) => {
      if (!node || typeof node !== "object") return;
      if (node.type === "element" && node.tagName === "img") {
        node.properties ??= {};
        if (!node.properties.sizes) {
          node.properties.sizes = "(min-width: 48rem) 660px, 100vw";
        }
        if (allowEager && !seenLeadImg) {
          seenLeadImg = true;
          node.properties.loading = "eager";
          node.properties.fetchpriority = "high";
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) visit(child, allowEager);
      }
    };

    let rootElementIndex = 0;
    for (const child of tree?.children ?? []) {
      const isElement = child?.type === "element";
      const allowEager = isElement && rootElementIndex < 2;
      if (isElement) rootElementIndex++;
      visit(child, allowEager);
    }
  };
}

// https://astro.build/config
export default defineConfig({
  site: "https://techmeat.dev",
  server: {
    allowedHosts: ["dev.techmeat.dev"],
  },
  image: {
    layout: "constrained",
    breakpoints: [480, 720, 960, 1280],
  },
  build: {
    inlineStylesheets: "always",
  },
  markdown: {
    rehypePlugins: [
      [
        rehypeExternalLinks,
        {
          target: "_blank",
          rel: ["noopener", "noreferrer"],
          protocols: ["http", "https", "mailto"],
        },
      ],
      rehypeOptimizePostImages,
    ],
  },
  integrations: [
    expressiveCode({
      emitExternalStylesheet: false,
      themes: ["github-light", "github-dark-dimmed"],
      themeCssRoot: ":root",
      themeCssSelector: (theme) =>
        theme.name === "github-dark-dimmed"
          ? '[data-theme="dark"]'
          : ':root:not([data-theme="dark"])',
      useDarkModeMediaQuery: false,
      defaultProps: {
        wrap: true,
      },
      styleOverrides: {
        borderRadius: "var(--radius-md)",
        borderWidth: "var(--rule-width)",
        codeFontFamily: "var(--font-mono)",
        codeFontSize: "var(--text-sm)",
        codeLineHeight: "1.55",
        uiFontFamily: "var(--font-body)",
        frames: {
          frameBoxShadowCssValue: "none",
        },
      },
    }),
    solid(),
    icon(),
    sitemap({
      filter: shouldIncludeInSitemap,
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const lastmod = sitemapLastmodMap.get(pathname);
        if (lastmod) {
          item.lastmod = lastmod.toISOString();
        }
        return item;
      },
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          es: "es",
          fr: "fr",
          de: "de",
          pt: "pt",
          ru: "ru",
          sr: "sr",
          tr: "tr",
          ar: "ar",
          hi: "hi",
          zh: "zh",
          bn: "bn",
        },
      },
    }),
    AstroPWA({
      registerType: "autoUpdate",
      manifest: {
        name: "techmeat.dev",
        short_name: "techmeat.dev",
        description: "Building real projects with AI-assisted coding.",
        theme_color: "#1c1d22",
        background_color: "#fbfbfd",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "/web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/apple-touch-icon.png",
            sizes: "180x180",
            type: "image/png",
            purpose: "any",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,svg,png,ico,woff2}"],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "document",
            handler: "NetworkFirst",
            options: {
              cacheName: "html-pages",
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
        navigateFallback: "/offline.html",
        navigateFallbackDenylist: [/^\/og\//, /^\/api\//],
      },
    }),
  ],
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es", "fr", "de", "pt", "ru", "sr", "tr", "ar", "hi", "zh", "bn"],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
});
