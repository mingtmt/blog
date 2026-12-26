# QA playbook

Harness notes for reviewing this blog. No keys or real data.

## Dev server

- Start: `npx astro dev --background`; logs: `npx astro dev logs`; stop: `npx astro dev stop`.
- Port 4321. Check rendered HTML with `curl -s http://127.0.0.1:4321/<path>` and grep for `<title>`, `lang="vi"`, `Bản nháp`, `Cập nhật`.
- Keystatic UI at `/keystatic` works in dev because `astro.config.mjs` skips the Cloudflare adapter in dev (no workerd). If `/api/keystatic/tree` returns 500 "exports is not defined", that wrapper is broken. Fallback: write `.mdoc` files by hand (frontmatter: `title`, `publishedAt: YYYY-MM-DD`, `updatedAt`, `description`, `draft`).

## Built site

- `npm run build`, then `npm run preview` (port 4321, serves `dist/`). Output is in `dist/client/` (not `dist/`).
- `/posts/<slug>` returns 307 to `/posts/<slug>/`; use trailing slash with curl `-L` or the browser.
- Stop preview on Windows: PowerShell `Get-NetTCPConnection -LocalPort 4321 -State Listen | % { Stop-Process -Id $_.OwningProcess -Force }`.
- Check unknown URL: `curl -i http://localhost:4321/posts/khong-ton-tai` (status AND body; body must contain the custom 404 page).

## Browser

- `playwright-cli open --headed --persistent <url>` from the temp run folder, `resize 375 700`, `eval "() => ..."`, `close`.
- Mobile check: `document.documentElement.scrollWidth` equals `clientWidth`; each `pre` has `overflow-x: auto`.

## Scripted checks

- `playwright-cli run-code --filename=<script>.js` (an `async page => {...}` function) covers many pages and widths in one run.
- Wait for preview after starting it: `curl --retry 15 --retry-delay 1 --retry-connrefused http://localhost:4321/`.
- Headed full-page screenshots can be cropped by the scrollbar width; judge overflow with `scrollWidth` vs `clientWidth`, not the image.
- Full-page screenshots can time out against the dev server; read the DOM there instead.
- Fonts really used (Vietnamese fallback check): CDP `CSS.getPlatformFontsForNode`; `isCustomFont` must be true.
- Contrast: walk text nodes, take computed `color` and the nearest ancestor background (both stops for a gradient).

## Temporary posts

- Name them `src/content/posts/tmp-*.mdoc` and delete exactly those. A small generator script covers 153/154 posts plus `xin-chao` (154/155 published) and a draft.
- Include a title that is one long unbroken word (newest card, older list, post page, previous-post link), a long description and a long code line.
- Stop preview before each rebuild.

## Comparing with a design export

- `.dc.html` files render without their `support.js`. `file:` is blocked, so serve the folder with a small Node static server on another port, with the script outside that folder.

## Empty state

- Move `src/content/posts/*.mdoc` to a temp folder, `npm run build`, grep `Chưa có bài viết nào.` in `dist/client/index.html`, move files back.
