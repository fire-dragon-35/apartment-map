---
name: frame-seo
description: Search and AI-answer visibility (SEO and AIO) for a Frame app - per-page titles and descriptions, heading outline, structured data, crawlable routes, sitemap, robots and llms.txt. Use when adding or changing a route, a landing page or supporting content.
---

# Search and AI visibility in a Frame app

Search engines and AI assistants reward the same thing: a page that states plainly what it is and answers a question
better than the alternatives. Structure makes that legible; it does not replace it.

## Every route

- **`Seo`** (`@frame/site`), once per route: `title` 50–60 characters, most specific words first (the brand is
  appended by `siteName`); `description` 120–160 characters, written as the answer the searcher wants. Unique per
  route. `noindex` on account, checkout, sign-in and error pages.
- **One `Heading level={1}`**, saying what the page is. Then `level={2}` per section and `level={3}` inside; the
  headings alone should read as the page's outline.
- **The answer first.** The first lines under the h1 (the hero lead or page intro) state what the page offers in one
  sentence, with the key fact. AI answers quote first sentences.
- Link related pages with descriptive text ("how travel times are calculated", not "read more").

## Structured data

- `Faq` emits `FAQPage` itself.
- Home page: `JsonLd` with `Organization` (name, url, logo) and `WebSite`.
- A paid plan: `Product` with an `Offer` (price, currency).
- Deep pages: `BreadcrumbList`.
- Only describe what is visible on the page.

## Crawlable routes

- Hash routes (`#/page`) are one URL to a crawler: everything after `#` is invisible to search. A page that should
  be found needs a real path (`/page`) with the host serving `index.html` for unknown paths.
- Most AI crawlers do not run JavaScript. For pages that should be found, prerender the HTML at build time (for
  Vite: a prerender step over the route list) or at least put the home page's title, description and an outline
  of its content in `index.html`.
- Serve `sitemap.xml` (every indexable path, with `lastmod`), `robots.txt` (pointing at the sitemap; do not block
  AI crawlers unless the owner wants to) and `llms.txt` (a short Markdown summary: what the product is, its main
  pages with one line each).

## Content that earns visibility

Follow `frame-content`, section 6: FAQ, how it works, data and sources, guides, glossary, comparisons, area or
category pages. One question per page, answered better than anywhere else, with facts from the product.

## Check

- Every indexable route: unique `Seo`, one h1, an outline that makes sense alone, the answer in the first lines.
- `sitemap.xml` lists exactly the indexable routes; `noindex` pages are not in it.
- View the page source (not the DOM): is the key content there without JavaScript?
