# Blog

Personal blog: Astro + Keystatic (local storage mode), deployed to Cloudflare Workers.

## Commands

- Build: `npm run build`
- Type check: `npx astro check`
- Manual deploy: `npm run deploy` (normally not needed, see below)

## Workflow

- Talk to the user in Vietnamese. Write code, comments, commits, branch names, and all repo documents (README, `docs/`, this file) in English.
- Build each new feature or fix on its own branch from an up-to-date `main`; never commit feature work directly to `main` (a push to `main` deploys to production).
- Branch names: `<type>/<short-kebab-description>`, e.g. `feat/post-list`, `fix/rss-dates`, `docs/readme-deploy`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<optional scope>): <imperative summary>`, e.g. `feat(posts): add post list page`. Summary in lowercase, no trailing period, at most 72 characters.
- Types for both branches and commits: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.
- Merge into `main` through a pull request, only after the user approves.

## Deployment

- Cloudflare Workers Builds is connected to `github.com/mingtmt/blog`: every push to `main` builds (`npm run build`) and deploys (`npx wrangler deploy`).
- Live URL: https://blog.btminh-dev.workers.dev (no custom domain yet).
- The Worker name in the Cloudflare dashboard must match `name` in `wrangler.jsonc` (`blog`).
- `site` in `astro.config.mjs` must match the live URL; update it when a custom domain is added.

## Notes

- Keystatic (`/keystatic`) is enabled only for `astro dev` (see `astro.config.mjs`); production is fully static.
- Content schema lives in `keystatic.config.ts`.
- Specs, plans and the QA playbook go in `docs/`. Do not commit review reports; summarize the findings in the pull request instead.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
