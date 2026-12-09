# Plan: basic posts

Spec: [docs/specs/basic-posts.md](../specs/basic-posts.md). Branch: `feat/basic-posts`.

Check owners: `build` runs unit tests and `npx astro check`; `review` runs the browser pass and `npm run build`.

## Steps

- [x] **1. Keystatic ↔ Astro content pipeline** (riskiest part, built first)
  - Files: `keystatic.config.ts` (collection `posts`), `src/content.config.ts` (Astro collection, Markdoc loader), `src/content/posts/xin-chao.mdoc` (sample post), `src/pages/posts/[slug].astro` (bare page: title and rendered content).
  - Done when: a post created in `/keystatic` lands as a `.mdoc` file with all fields (AC-1), `/posts/xin-chao` renders headings, lists, links and code (AC-3, content part), and `npx astro check` passes.

- [x] **2. Post logic, home list, drafts and dates**
  - Files: `src/lib/posts.ts` (pure functions: draft filter by mode, sort newest first with title tie-break, Vietnamese date format, "show update line" rule), `src/lib/posts.test.ts`, `package.json` (`test` script: `node --test`, no new dependency), `src/pages/index.astro` (list and empty state), `src/pages/posts/[slug].astro` (dates, update line, "Bản nháp" label, drafts skipped in `getStaticPaths` on build).
  - Tests: sorting and tie-break, draft filtering in dev vs prod, date format, update line shown only when `updatedAt > publishedAt`.
  - Done when: tests pass, and AC-2, AC-4, AC-5 and AC-6 hold.

- [ ] **3. Layout, styling, meta and 404**
  - Files: `src/site.ts` (blog name), `src/layouts/BaseLayout.astro` (`lang="vi"`, title pattern, meta description, header, footer), `src/styles/global.css` (variables, prose, code block overflow), `src/pages/404.astro`; switch `index.astro` and `[slug].astro` to the layout.
  - Done when: AC-7, AC-8 and AC-10 hold, and AC-9 (`astro check` and build) passes on the whole feature.

## Notes

- Pure logic lives in `src/lib/posts.ts` with no `astro:content` import, so `node --test` can run it directly (Node ≥ 22.18 strips TypeScript types).
- Verify Keystatic's slug output for Vietnamese titles in step 1; if it keeps diacritics, pass a custom `slugify`.
