# Plan: branding

Spec: [docs/specs/branding.md](../specs/branding.md). Branch: `feat/branding`. One commit per step; the site works after each one.

Check owners: `build` runs `npm test` and `npx astro check`; `review` runs `npm run build` and the browser pass.

## Steps

- [x] **0. Baseline**
  - `npm ci`, then tests, type check and build on the untouched code, to have a point of comparison.

- [x] **1. Tomato graphics and block logic** (riskiest part, built first)
  - Files: `src/lib/tomato.ts` (grid, ripening order, color ramps, voxel and flat SVG), `src/lib/blocks.ts` (post, block and tomato numbers), `src/lib/tomato.test.ts`, `src/lib/blocks.test.ts`.
  - Tests first: AC-1 (154 cells, order lists each once) and AC-2 (0, 1, 154, 155 and 308 posts, drafts ignored).
  - Done when: tests pass and the rendered SVG matches the approved design side by side.

- [x] **2. Shared shell: names, fonts, colors, header, footer**
  - Files: `src/site.ts`, `astro.config.mjs` (self-hosted IBM Plex through Astro's Fonts API), `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/pages/404.astro`, `src/content/posts/xin-chao.mdoc`, new `src/components/Tomato.astro` and `src/components/Logo.astro`, `public/favicon.svg`, `public/favicon.ico`.
  - Done when: every page has the new shell, and AC-7 holds.

- [ ] **3. Home page**
  - Files: `src/pages/index.astro`.
  - Done when: the page is right with 0, 1, 5 and 155 posts (AC-3, AC-4). Temporary posts are deleted before the commit.

- [ ] **4. Post page and code blocks**
  - Files: `src/pages/posts/[slug].astro`, new `markdoc.config.mjs` (Shiki extension that ships with `@astrojs/markdoc`, colors from CSS variables), `src/styles/global.css`.
  - Done when: AC-5, AC-6 and AC-11 hold.

## Review and deploy

- `review`: build, browser pass at 375px and 1280px, no client script, no request to another host (AC-3 to AC-11).
- Owed after deploy, run by the agent: home page, a post, the 404 page and the favicon on the live site.

## Rendering notes

Values from the approved design that the spec does not list. Units are grid cells.

- **Normal** at a cell: `nx = (x + .5 - 8) / 8.6`, `ny = (y + .5 - 8.6) / 7.4`, `nz = sqrt(1 - min(nx² + ny², .97))`.
- **Block height**: body `max(.5, nz * 3.6)`; leaf `nz * 3.6 + 1.5`; stem (rows 0 and 1) `3.6`; all rounded to `.5`. The highlighted block is `1.6` higher.
- **Projection**: the front face moves by `(-.36, +.36)` per unit of height, so the top and right sides are visible. Draw rows from bottom to top, and columns from left to right.
- **Tone** (0 to 6, index into the ramp): body `1.5 + 4.4 * (-.5 nx - .58 ny + .64 nz)`, minus `1.6` when a leaf is directly above or above left; leaf `2.6 - 1.2 nx`, plus `1` for the stem. Cells `3,5 3,6 2,6 2,7` are always 6 (highlight), and a highlighted block is always 4.
- **Faces**: front uses the tone with a `.05` border one tone darker, top is one tone lighter, right side is two tones darker.
- **Shadow**: two blurred copies of the silhouette, `(1.5, 2.2)` with blur `.75`, and `(.5, .9)` with blur `.3`.

## Notes

- No new dependency. Fonts are downloaded at build time, so the Cloudflare build needs network access to the font provider.
- Ask the user before opening the pull request; a merge into `main` deploys to production.
