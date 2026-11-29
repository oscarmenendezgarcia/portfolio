// Content module — Writing section articles.
// Single source of truth for the Writing section and the long-form pages
// rendered at /writing/[slug].
//
// The section is currently DISABLED: ARTICLES is empty, <Writing /> is not
// rendered on the home page and "Writing" is absent from the nav. Only
// first-person articles that Oscar has written and can stand behind belong
// here — no placeholder hrefs (BUG-001, agent-docs/writing/bugs.md) and no
// ghost-written content.

export type ArticleBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[] };

export type Article = {
  /** URL segment: rendered at /writing/[slug]. */
  slug: string;
  title: string;
  /** ISO 8601 date (YYYY-MM-DD) */
  date: string;
  /** Pre-formatted display string ("Mon DD, YYYY") */
  dateDisplay: string;
  platform: "LinkedIn" | "X" | "Blog";
  excerpt: string;
  /** Internal route, e.g. "/writing/my-slug". */
  href: string;
  /** Long-form body rendered at /writing/[slug]. */
  body: ArticleBlock[];
};

/** Articles sorted newest-first. Empty until real articles are published. */
export const ARTICLES: Article[] = [];
