# Blog

Personal blog built with [Astro](https://astro.build), content managed with [Keystatic](https://keystatic.com), deployed to [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/).

Live: https://blog.btminh-dev.workers.dev

## Stack

- Astro (static output) + `@astrojs/cloudflare` adapter
- Keystatic in local storage mode: admin UI at `/keystatic`, available only in `npm run dev`
- React and Markdoc integrations (required by Keystatic)

## Commands

| Command                  | Action                                         |
| :----------------------- | :--------------------------------------------- |
| `npm install`            | Install dependencies                           |
| `npm run dev`            | Dev server at `http://127.0.0.1:4321`          |
| `npm run build`          | Build to `./dist/`                             |
| `npm run preview`        | Preview the build locally (Wrangler runtime)   |
| `npm run deploy`         | Manual build and deploy with `wrangler deploy` |
| `npm run generate-types` | Generate Cloudflare binding types              |

## Editing content

1. `npm run dev`, then open `http://127.0.0.1:4321/keystatic`.
2. Keystatic writes content files into the repo.
3. Commit and push to `main`; Cloudflare rebuilds and deploys.

## Deployment

[Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) is connected to this repo. Every push to `main` runs `npm run build` and then `npx wrangler deploy`. Build logs are in the Cloudflare dashboard under the `blog` Worker.

To add a custom domain:

1. In the `blog` Worker, add it under **Settings → Domains & Routes → Custom Domain**.
2. Update `site` in `astro.config.mjs` to the new URL.
