# Review feat/basic-posts (feature tier, full matrix once)

## Findings
1. HIGH, AC-7 not met: wrangler.jsonc:7-10 (assets has no `not_found_handling`; dist/client/wrangler.json also has none). `npm run build` + `npm run preview`, then `curl -i http://localhost:4321/posts/khong-ton-tai` -> HTTP 404 but content-length 0, so the custom 404 page is NOT served. `/404` returns 200 and `/404.html` redirects to `/404`. Production (Workers) is likely the same; not verified (no deploy). Suggested fix: `"not_found_handling": "404-page"` in assets, then recheck.
2. MEDIUM, AC-1 not verified: in `astro dev`, `/keystatic` loads but `/api/keystatic/tree` returns 500 "exports is not defined" (runner-worker), so entries cannot be listed or saved from the UI. Repro: dev, open /keystatic/collection/posts/create, console. Unknown whether `main` has the same problem (diff only touches keystatic.config.ts, which looks unrelated).
3. LOW: src/layouts/BaseLayout.astro:39 `new Date().getFullYear()` is fixed at build time (stale until next deploy). Fine for now.

## Passed
- AC-5: draft listed and opens with "Bản nháp" in dev; after build no `posts/bai-thu` in dist/client, not on `/`.
- AC-3: /posts/xin-chao has h2, 3 li, links, pre; date "9 tháng 12, 2026".
- AC-4: updatedAt later shows "Cập nhật 8 tháng 12, 2026"; equal or missing shows none.
- AC-2: home order 9/12, 5/12, 1/12 with linked title, date, description.
- AC-8: lang="vi", title "<page> · mingtmt" (home "mingtmt"), meta description on home and posts. 404 page not reachable, see 1.
- AC-6: no posts -> build ok (glob warns "No files found"), index.html has "Chưa có bài viết nào.".
- AC-10 (375px): no horizontal scroll on / and /posts/xin-chao; pre scrolls inside box (scrollWidth 825 > 320, overflow-x auto).
- Zod date format: hand-written `publishedAt: 2026-12-05` (Keystatic's date format) parses fine.

## Not checked
- AC-1 via Keystatic UI (finding 2); I used hand-written files, so bai-thu.mdoc field output from Keystatic is unverified.
- AC-8 on the 404 page (finding 1). Production behaviour, AC-9 (builder ran it).

## Local data changed
- Temp posts bai-thu.mdoc and bai-cu.mdoc created and deleted; xin-chao.mdoc moved and restored. dist/ rebuilt (ignored). Dev server and preview stopped, snapshots deleted.
- New untracked file: docs/qa/playbook.md (the only entry in `git status`; commit or delete it).

---

# Re-review 75cdb6f..3f6988c

## Findings
None blocking. Notes:
- LOW, astro.config.mjs:35-54: wrapper is correct. `astro:config:setup` runs first and sets `isDev` before any other hook; `build` and `preview` commands run all adapter hooks (verified by build and preview). Dev now has no adapter (no workerd), so dev no longer matches production runtime; fine for a static site.
- INFO: dist/client/wrangler.json has no "main" key and dist/server is empty. The same JSON had no "main" in the first review (before 3f6988c), so shape is unchanged; the deploy is assets-only. The brief expected a server entry, so please confirm that is intended.

## Passed
- Check 1: `npm run build` ok (3 pages). dist/client has index.html, posts/xin-chao, 404.html, _headers, wrangler.json (assets `not_found_handling: "404-page"`). `npx wrangler deploy --dry-run` passes (12 assets read, no bindings).
- AC-1 (must-pass): in dev, `/api/keystatic/tree` no longer 500; /keystatic lists bai-thu and xin-chao; creating "Bài thử" wrote src/content/posts/bai-thu.mdoc with title, publishedAt 2026-12-05, updatedAt 2026-12-08, description, draft, body; dev renders it ("Bản nháp", "Cập nhật"), no schema errors. File deleted afterwards.
- AC-7 (must-pass): preview `curl -i /posts/khong-ton-tai` -> HTTP 404 with the custom page body ("Quay lại trang chủ").
- AC-8 on 404: lang="vi", title "Không tìm thấy trang · mingtmt", meta description present.
- Regression: / and /posts/xin-chao/ 200 in dev and preview; draft listed in dev only (preview: 0 "Bản nháp", /posts/bai-thu/ 404).

## Not checked
- Real deploy on Workers (not allowed); the 404 behavior on production relies on the same assets setting.

## Local data changed
- bai-thu.mdoc created and deleted. dev and preview stopped, snapshots deleted. `git status`: only `?? docs/qa/` (left as is).
