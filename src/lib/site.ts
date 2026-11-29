import { defaultLocale, type Locale } from "../i18n/config";

export const SITE_URL = "https://techmeat.dev";
export const SITE_NAME = "techmeat.dev";
export const TWITTER_HANDLE = "@techmeat";
export const AUTHOR_ID = `${SITE_URL}/about/#author`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const BLOG_ID = `${SITE_URL}/#blog`;

export function resolveSite(site: URL | undefined): URL {
  return site ?? new URL(SITE_URL);
}

export function blogId(locale: Locale, site?: URL): string {
  const base = resolveSite(site);
  const path = locale === defaultLocale ? "/#blog" : `/${locale}/#blog`;
  return new URL(path, base).toString();
}

export function ensureTrailingSlash(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  if (pathname.endsWith("/") || /\.[a-z0-9]+$/i.test(pathname)) return pathname;
  return `${pathname}/`;
}

export const AUTHOR = {
  "@type": "Person",
  "@id": AUTHOR_ID,
  name: "Sergey Eroshenkov",
  jobTitle: "Software Engineer",
  url: `${SITE_URL}/about/`,
  knowsAbout: [
    "AI-assisted software development",
    "AI coding agents",
    "Frontend architecture",
    "Agent memory systems",
    "Workflow automation",
  ],
  sameAs: [
    "https://github.com/itechmeat",
    "https://x.com/techmeat",
    "https://www.linkedin.com/in/techmeat/",
    "https://t.me/techmeat",
  ],
} as const;
