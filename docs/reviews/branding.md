# Review feat/branding

## First review, 59ca1ce..fee7d49: not ready
### Findings
1. HIGH: a long unbroken title scrolls the page sideways. Older list src/pages/index.astro:359, post h1 src/pages/posts/[slug].astro:168, previous link [slug].astro:202.
   Repro: build with a 60+ char one-word title, open at 375px: scrollWidth / = 733, own page 1250 (1280px: 1288, 2224). Newest card and code blocks are fine.
   Fix tried in browser (no overflow after): `min-width:0; overflow-wrap:anywhere` on .older-link and h1; `overflow-wrap:anywhere` on .post-prev-link.
2. MEDIUM: a long URL/word in a description also scrolls: index.astro:259, :372, [slug].astro:177 (375px: 880 / 902 / 963). Add overflow-wrap.
3. LOW: at 375px the card's block tag wraps and the line starts with "·" (index.astro:63,69).
4. LOW: aria-label on a div with no role (index.astro:99) is not reliably announced; the visible label covers it.
### Passed
- AC-3, AC-5: current content; previous link skips a draft. AC-4: 155 (one small tomato, "Quả 2, khối 1/154"), 154 (full ripe, none small), 5, 0; no draft trace in dist.
- AC-6: all text/syntax pairs >= 6.6:1, badge (dev) about 6.4:1; syntax colors applied. AC-7: titles, author meta, no "mingtmt" as blog name.
- AC-8: ICO 16+32 valid, tomato clear at 16px. AC-10: no script tag, only own host, IBM Plex renders ế ữ ợ ằ. AC-11: dev draft label, no block number, no tomato.
- AC-9 with current content: no scroll at 375/1280 on /, post, 404; matches design (spec title differs as intended).
- 155-post page: one h1, no duplicate ids, 141 KB (9.8 KB gzip). Diff read: no other bug found.
### Not checked
- Favicon in a real browser tab (rendered at 16px on canvas instead). AC-1, AC-2, AC-12 tests/astro check: builder's, not rerun (build passed).
### Owed after deploy (agent, per plan)
- Live /, a post, 404, favicon; Cloudflare build downloads the fonts (live: unknown).
### Local state
- Temp posts deleted, xin-chao.mdoc restored; git status: only docs/qa/playbook.md (uncommitted). dist/ rebuilt from the current content.
- Left running: nothing. Shots: shots/ (6).
### Slowed by
- Preview needs a retry wait; dev full-page screenshot timed out once.

## Manager finding, fixed in the same commit

- LOW: home title line-height 1.08 let the descender of g touch the diacritics of the next line. Now 1.2, also on the post h1 (approved design: 1.08 and 1.12).

## Second review b6700d5: PASS, no new findings
Passed (375 and 1280px):
1. 60+ char words and long URLs: scrollWidth = clientWidth on / (card and list, 155 posts), the long post and the page with the long previous link.
2. Long Vietnamese titles never break inside a word (card and h1 with 'Bản nháp' badge in dev, list, previous link); unbroken words do wrap.
3. Block tag never starts with a dot (tomato 1 and tomato 2, up to 154/154).  4. Home title and post h1 lines no longer touch.
5. /, /posts/xin-chao/ and 404 with current content match the approved look, no sideways scroll.
Not checked: tests and astro check (builder's); live site (owed after deploy).
Local state: temp posts deleted, git status clean, dist/ built from current content, no server or browser left running.
Shots: 6 replaced in shots/ plus shots/long-title-375.png. Slowed by: dev server missed its 30s start once and reloaded on first visit.
