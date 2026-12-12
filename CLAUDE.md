# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Marketing website for Aibooking.dk. React 18 + TypeScript + Vite SPA, styled with Tailwind CSS, deployed on Vercel. Danish is the primary language; the site is also fully available in English, Spanish, German and French via `react-i18next` (see `src/i18n`). Every page and every blog post must exist in all five languages, written natively for that market (local keywords, examples and currency) rather than translated word for word. The URL always decides the language (unprefixed is Danish, `/en`, `/es`, `/de`, `/fr`); a visitor who lands on the site from outside and whose browser prefers another site language is sent to the same page in that language by the inline script in `index.html` (never crawlers or link previews, never on internal navigation, and not once they have picked a language in the menu or closed `LanguageSuggestion`); otherwise `LanguageSuggestion` offers it, and browsers in other languages are offered English, which is also the `x-default` hreflang. UI texts load one language at a time: `src/i18n/resources/<lang>.ts` bundles that language's JSON files, so a new namespace goes in all five resources files and in `PAGE_NAMESPACES`/`SHARED_NAMESPACES` in `src/i18n/config.ts`, and every language must have every key (there is no fallback language).

## Routing

There is no router library. `src/App.tsx` maps URL paths to page components manually via `window.history.pushState` and a `popstate` listener. When adding a page:

1. Add the page component under `src/pages`
2. Add its path to `pathMap` and `pageMap` in `src/App.tsx`, and to `PAGE_PATHS` in `src/utils/pagePaths.ts`
3. Add the route to `routeMap` in `scripts/generate-sitemap.js` so it appears in `public/sitemap.xml`

Internal links must be real `<a href>` elements so crawlers can follow them: use `<PageLink page="…" onClick={() => onNavigate('…')}>` (`src/components/PageLink.tsx`), never a `<button>` that calls `onNavigate`. Render-time code must not touch `window`/`document` (use `currentPathname()` from `src/utils/currentPath.ts`), because pages are also rendered at build time.

`vercel.json` has no catch-all rewrite: every page must be prerendered (so it must be in the sitemap), and any other URL gets `dist/404.html` (`NotFoundPage`, noindex) with a real 404 status.

## Prerendering and IndexNow

`npm run build` prerenders every URL in the sitemap to static HTML (`src/entry-server.tsx` + `scripts/prerender.js`), with that page's title, meta description, canonical, hreflang and content, so crawlers that don't run JavaScript see real pages. `vercel.json` `cleanUrls` serves `dist/funktioner.html` at `/funktioner`. The script warns about pages without an `<h1>`, under 300 words, or with a meta description over 160 characters — keep descriptions at 155 characters or less. `SEO.tsx` spells the brand "Aibooking.dk" and drops the ` | Aibooking.dk` title suffix when the title would exceed 60 characters, so write the keyword part of a title to fit in about 60.

On Vercel production builds it also submits pages whose content changed since the live site (compared via `/indexnow-manifest.json`) to IndexNow, using the key file in `public/`, and sets sitemap `<lastmod>` to the date each page last changed.

URLs are Danish and SEO-optimized (e.g. `/funktioner`, `/brancher`, `/kontakt`) — keep that convention for new top-level pages.

## Blog content

Blog categories, types and helpers live in `src/content/blog.ts`; the posts themselves are static data in `src/content/blogPosts/*.ts`, one file per topic cluster (no database). `BlogPage`, `BlogPostPage`, and `BlogCategoryPage` read them via the exported helpers (`getPublishedPosts`, `getPostBySlug`, `getPostsByCategory`, `getRelatedPosts`). To add a post, add an entry to the matching cluster file — `scripts/generate-sitemap.js` reads published posts from those files, so the sitemap picks it up on the next build. The same script rewrites the article list in `public/llms.txt` (between the `articles:start`/`articles:end` markers) from the posts' Danish titles and English excerpts — edit the rest of `llms.txt` by hand when pages or product facts change. Posts are written in Danish and English: titles, excerpts, FAQ and metadata on the post itself, and the article HTML in `src/content/blogBodies/<da|en>/<cluster>.ts` keyed by slug (a separate chunk, loaded only on blog post pages); the Spanish, German and French versions go in `src/content/blogTranslations/<lang>/<cluster>.ts` (each language is lazy-loaded as its own chunk). The sitemap script fails the build if a published post is missing a translation. Give each post its own `faq` (rendered with FAQPage schema), `related` slugs, `sources` for external claims, and set `updated_at` when you substantially rewrite it. New covers: `node scripts/generate-blog-covers.js`, then `node scripts/render-blog-cover-images.mjs` for the JPEG used as og:image.

Before writing a new post, check that no existing post already answers the same search intent — extend that one instead. When merging posts, add the old slug to `blogRedirects` in `src/content/blog.ts` and a 301 (with and without the `/:lang` prefix, plus `/pt/blog/<old>` → `/en/blog/<new>` above the `/pt` catch-all) to `vercel.json`; the sitemap script fails the build if a redirect targets an unpublished post. AI receptionist content must recommend that the AI introduces itself as an AI (EU AI Act art. 50). Current SEO status and the measurement plan: `docs/SEO-AUDIT-2026-10.md`; verified product capabilities and claims the backend does not support: `docs/PRODUCT-INTELLIGENCE-2026-11.md`.

## Contact form

The industry contact form (`src/components/industries/ContactForm.tsx`) POSTs to `api/contact.ts`, a Vercel serverless function that sends an email via Resend. Only `RESEND_API_KEY` must be set as a Vercel environment variable — `CONTACT_EMAIL_TO` and `CONTACT_EMAIL_FROM` are optional and fall back to sensible defaults (see `.env.example`).

## Search engines

`public/robots.txt` uses a single `User-agent: *` group on purpose (a bot-specific group would override the shared `Disallow` rules). Google Search Console / Bing ownership is verified with a meta tag injected by `vite.config.ts` from the `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` build env vars. Only add `aggregateRating`/review structured data if the reviews are visible on the page.

## No backend database

Content is static and the contact form is a serverless email function — do not introduce a database or third-party backend dependency without discussing it first.

## Public-facing documentation

`README.md` is a product presentation for customers: describe features and benefits only. Do not name underlying technology vendors (voice, telephony, AI or hosting providers) in the README or other public docs. Internal SEO notes live in `docs/`.

## Commands

```bash
npm run dev         # local dev server
npm run typecheck    # tsc --noEmit
npm run lint          # eslint
npm run build         # generates sitemap.xml, then vite build
```
