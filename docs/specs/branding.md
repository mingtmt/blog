# Branding: the 154-block tomato

## Goal

Give the blog its own identity. The brand is **154MB**, drawn as a voxel tomato made of exactly 154 blocks, and every published post ripens one block. Reading pages stay calm: the 3D look is used around the content, never inside the text.

## Scope

- **Names** (`src/site.ts`): the blog is `154MB`, the author is `mingtmt`. Page titles become `<page> · 154MB`; the author appears in the post meta line, the footer and `<meta name="author">`.
- **Tomato graphics**, rendered to static SVG at build time from one grid and one set of color ramps:
  - *Voxel tomato*: home page (current ripeness) and post page (grey, with only this post's block in red).
  - *Flat shaded tomato*: header logo next to the pixel wordmark `154MB`, completed tomatoes, favicon.
- **Block logic** (pure functions with tests): post number, block number, tomato number, count of completed tomatoes.
- **Home page**: coral header band with logo, title "Ghi lại những gì mình học mỗi ngày", progress line, newest post as a raised card, voxel tomato, then the "Các bài trước" list with a small cube, date and block number for each post.
- **Post page**: coral band with logo, grey tomato and block number beside the article, title, description, author and dates, content, link to the previous post.
- **404 page**: same header, footer and colors.
- **Code blocks**: dark background, red extruded edge, syntax colors.
- **Fonts**: IBM Plex Sans and IBM Plex Mono with Vietnamese glyphs, self-hosted.
- **Favicon**: `favicon.svg` and `favicon.ico` replaced with the flat tomato.
- **Post "Xin chào"**: the two places that use `mingtmt` as the blog name become `154MB`. The site description keeps "Blog cá nhân của mingtmt…", because there it names the author.

## Decisions

- **After 154 posts a new tomato starts green.** Post `n` is block `(n - 1) % 154 + 1` of tomato `floor((n - 1) / 154) + 1`. The home page shows the tomato in progress, with completed ones as small ripe tomatoes. A tomato stays on screen fully ripe until the next post starts a new one.
- **Post numbers follow `publishedAt`, oldest first**, with ties in the reverse of the list order. Numbers shift if an old post is deleted or backdated. This is acceptable because URLs do not contain them.
- **Drafts have no number** and never ripen a block, so dev and production show the same tomato.
- **The newest block is raised and bright red**, so that a single post is visible at launch.
- **Tomato number is shown only from the second tomato on**, because "quả thứ 1" means nothing to a reader before that.
- **No client JavaScript**: everything is static SVG and CSS, so pages stay fast.
- **Self-hosted fonts**: no request to another host and no layout shift from a third party.
- **Extruded edges use CSS `box-shadow`**, so they need no extra markup.

## Design reference

Approved design: page "Vòng 3" of the private design canvas. The values below are what the code needs.

Grid, 16 × 15 (`O` body, 154 cells; `L` leaf, not counted):

```
........LL......
.......LL.......
..OOOLLLLLLOOO..
.OOLLLLLLLLLLOO.
OOOOLLOLLOLLOOOO
OOOOLOOLLOOLOOOO
OOOOOOOOOOOOOOOO
OOOOOOOOOOOOOOOO
OOOOOOOOOOOOOOOO
OOOOOOOOOOOOOOOO
.OOOOOOOOOOOOOO.
.OOOOOOOOOOOOOO.
..OOOOOOOOOOOO..
...OOOOOOOOOO...
....OOOOOOOO....
```

Color ramps, dark to light:

- Ripe: `#6B0F0C #8F1712 #B3221A #D43423 #E9553F #F58468 #FFC0A8`
- Unripe: `#66854A #7F9E59 #9AB66E #B4CB88 #CADCA5 #DEEAC2 #F2F7E2`
- Leaf: `#12301C #1A4327 #245633 #326B41 #478453 #66A06F #8DBE93`
- Grey (post page): `#A9927F #BBA592 #CDB9A7 #DCCBBB #E8DACD #F2E8DE #FBF5EF`

Page colors: text and footer `#2A0F0C`, links `#B3221A`, muted text `#6B5450`, lines `#EEDDD8`, header band `#FFE6DB` to `#F8B8A2`, inline code `#FDECE6`.

Blocks ripen from the bottom up in a fixed, slightly uneven order (`x,y` from the top left):

```
9,14 5,14 11,14 6,14 8,13 10,14 7,13 8,14 4,14 9,13 10,13 8,12 11,12 7,14
12,13 5,13 11,13 7,12 6,13 10,12 3,13 4,12 5,12 9,12 10,11 2,11 12,12 7,11
4,13 6,12 6,10 14,11 3,12 8,10 5,11 4,10 8,11 13,11 10,10 9,10 2,12 6,11
11,11 4,11 13,10 5,10 6,9 3,9 13,12 1,10 9,9 3,11 4,9 12,10 9,11 7,9
7,10 12,11 1,11 2,10 3,10 10,9 1,9 6,8 8,8 2,9 12,8 11,10 1,8 3,8
5,8 14,9 0,9 14,10 8,9 11,8 15,9 0,8 5,9 13,9 14,8 10,8 12,9 9,7
0,7 11,9 13,7 7,8 13,8 4,8 5,6 6,6 2,7 9,8 4,7 1,6 6,7 2,8
15,8 12,7 5,7 4,6 15,7 7,7 2,6 1,7 10,7 7,6 9,5 15,6 8,7 13,6
3,6 3,7 13,5 11,7 5,5 9,6 2,5 14,7 1,5 10,6 9,4 11,6 1,4 8,6
12,6 0,6 6,5 10,5 12,5 0,5 14,5 3,5 3,4 14,6 12,4 15,5 6,4 0,4
13,4 15,4 2,4 1,3 14,4 13,2 13,3 2,2 4,2 2,3 14,3 12,2 3,2 11,2
```

## Non-goals

- Dark mode, animation, hover effects on the tomato, blocks that link to posts.
- Images in posts, Open Graph images, RSS, sitemap, tags, About page.
- A custom domain, or renaming the repo or the Worker.

## Edge cases

- **No published posts**: fully green tomato, "Chưa có bài viết nào.", no card and no list.
- **One published post**: card only; the "Các bài trước" section is not rendered.
- **Exactly 154 posts**: one fully ripe tomato, no small ones. **155 posts**: one small ripe tomato, and the second tomato with 1 block.
- **Oldest post**: no previous-post link.
- **Draft in dev**: listed with the "Bản nháp" label and no block number; its page shows no tomato.
- **Long titles and wide code**: titles wrap; code scrolls inside its own box.

## Acceptance criteria

- **AC-1**: The grid has exactly 154 body cells, and the ripening order lists each of them once. Check: unit test.
- **AC-2**: Block logic is right for 0, 1, 154, 155 and 308 posts, ignores drafts, and numbers posts oldest first. Check: unit test.
- **AC-3**: Open `/` with the current content. It shows the logo, the title "Ghi lại những gì mình học mỗi ngày", "Xin chào" in the raised card, one raised red block, and no "Các bài trước" section. Check: browser.
- **AC-4**: With several temporary posts, `/` shows the newest in the card and the others in the list, newest first, each with date and block number. With 155, one small ripe tomato also appears, and the newest post reads as block 1 of tomato 2. Check: browser.
- **AC-5**: Open `/posts/xin-chao`. It shows the grey tomato with one red block, "Khối số 1 trên 154", author `mingtmt`, the date and the content, and no previous-post link. Check: browser.
- **AC-6**: Code blocks have syntax colors, and text and code colors reach a contrast of at least 4.5:1. Check: computed colors.
- **AC-7**: Page titles end in `154MB`, `<meta name="author">` is `mingtmt`, and no page calls the blog `mingtmt`. Check: `grep` in the build output.
- **AC-8**: The favicon shows the tomato and is recognizable at 16px. Check: browser tab.
- **AC-9**: At 375px and 1280px, `/`, a post and the 404 page match the approved design and have no horizontal page scroll. Check: browser.
- **AC-10**: Pages load no client script and make no request to another host. Check: network panel on the built site.
- **AC-11**: A draft appears in dev without a block number, and the production build has no trace of it. Check: dev server and build output.
- **AC-12**: `npm test`, `npx astro check` and `npm run build` pass. Check: command output.

## Environment

Preflight on 2026-12-26 (Windows, Node 26.15.0):

- Dependencies installed with `npm ci`. Baseline on the untouched code: `npm test` 7 of 7, `npx astro check` 0 errors, `npm run build` 3 pages.
- Available: `playwright-cli`, the Shiki extension of `@astrojs/markdoc`, Astro's Fonts API, network access to the font provider. No database or Docker is needed.
- No dev server was running before the run.
- Font download during the Cloudflare build: unknown until the first deploy of this branch.
