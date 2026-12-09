# Basic posts

## Goal

Let the author write posts in Keystatic (`/keystatic`, dev only) and publish them as static pages: a post list on the home page and one page per post.

## Scope

- **Keystatic collection `posts`**, stored as Markdoc in `src/content/posts/<slug>.mdoc`. Fields:
  - `title`: required; the slug is generated from it and can be edited.
  - `publishedAt`: required date.
  - `updatedAt`: optional date.
  - `description`: required, short plain text; shown in the list and used as the meta description.
  - `draft`: boolean, default `false`.
  - `content`: Markdoc body, without images.
- **Astro content collection `posts`**, with a schema that matches the Keystatic fields.
- **Shared layout**: `lang="vi"`, `<title>` and meta description, a header with the blog name linking to `/`, a footer, and a readable single column.
- **Home page `/`**: all published posts, newest `publishedAt` first. Each entry shows title (linked), date and description.
- **Post page `/posts/[slug]`**: title, published date, "Cập nhật <date>" when `updatedAt` is set, then the rendered content.
- **Drafts**: shown in `astro dev` with a "Bản nháp" label; excluded from the production build (no page, not listed).
- **Custom 404 page**: in Vietnamese, uses the shared layout, links back to `/`.
- **Site constants**: blog name `mingtmt` in one module.
- **Sample post**: "Xin chào", published, so the flow can be checked end to end.
- **Styling**: plain CSS, meaning a global stylesheet (color and typography variables, prose styles) plus scoped component styles.

## Decisions

- Vietnamese only, so no i18n routing. Simplest option, and it fits the audience.
- Markdoc, because it is already installed and is Keystatic's native format.
- URL `/posts/[slug]`, because it leaves room for `/about` and `/tags` later.
- Plain CSS, because it adds no dependency and a minimal blog doesn't need Tailwind.
- Dates are formatted with `Intl.DateTimeFormat('vi-VN')` (e.g. "9 tháng 12, 2026"), so no date library is needed.
- No pagination, to be added when there are more than 30 posts.
- Field `updatedAt` is in this feature, because it is cheap and later reused for SEO and RSS.

## Non-goals

- Images (cover or inline), tags, RSS, sitemap, Open Graph, search, comments, dark mode, About page, code highlighting beyond Astro's default, reading time, table of contents.

## Edge cases

- **No published posts**: the home page shows "Chưa có bài viết nào." and the build still succeeds.
- **Unknown slug**: the custom 404 page is served with HTTP status 404.
- **Vietnamese titles**: the generated slug is ASCII without diacritics (e.g. "Xin chào" becomes `xin-chao`).
- **Same `publishedAt`**: order is stable, with ties broken by title.
- **`updatedAt` earlier than or equal to `publishedAt`**: the update line is not shown.
- **Invalid frontmatter** (missing required field): the build fails with the content collection error, never publishing silently.

## Acceptance criteria

- **AC-1**: In `astro dev`, create a post in `/keystatic` with title "Bài thử". A file `src/content/posts/bai-thu.mdoc` appears with all fields. Check: open the file.
- **AC-2**: Open `/`. It shows every published post, newest first, each with linked title, date in Vietnamese format and description. Check: browser, after adding two posts with different dates.
- **AC-3**: Open `/posts/xin-chao`. It shows the title, "9 tháng 12, 2026"-style date and the rendered Markdoc (headings, lists, links, code blocks). Check: browser.
- **AC-4**: A post with `updatedAt` later than `publishedAt` shows "Cập nhật <date>", and one without `updatedAt` shows no update line. Check: browser.
- **AC-5**: Set a post's `draft` to true. In `astro dev` it is listed and opens with a "Bản nháp" label. After `npm run build`, `dist/` has no page for it and `/` does not list it. Check: browser and `dist/`.
- **AC-6**: Remove all published posts temporarily and run `npm run build`. The build succeeds and `/` shows "Chưa có bài viết nào.". Check: build output and preview.
- **AC-7**: Open `/posts/khong-ton-tai` on `npm run preview`. The custom 404 page loads with status 404. Check: browser network tab.
- **AC-8**: Every page has `lang="vi"`, a `<title>` of "<page title> · mingtmt" (home: "mingtmt"), and a meta description. Check: view source.
- **AC-9**: `npx astro check` and `npm run build` pass with no errors.
- **AC-10**: Pages are readable on a 375px-wide viewport, with no horizontal scroll and code blocks scrolling inside their box. Check: browser devtools.
