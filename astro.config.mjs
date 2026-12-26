// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import cloudflare from '@astrojs/cloudflare';
import keystatic from '@keystatic/astro';

/**
 * Keystatic runs in local storage mode, which reads and writes files on disk,
 * so its admin UI (/keystatic) is only enabled for `astro dev`.
 * @returns {import('astro').AstroIntegration}
 */
function keystaticDevOnly() {
  const integration = keystatic();
  return {
    name: integration.name,
    hooks: {
      'astro:config:setup': (options) => {
        if (options.command === 'dev') {
          integration.hooks['astro:config:setup']?.(options);
        }
      },
    },
  };
}

/**
 * Keystatic's local storage mode requires Node.js filesystem access and cannot
 * run inside Cloudflare's `workerd` dev runner. Because this site is fully
 * static in production, skip the Cloudflare adapter during `astro dev`.
 * @param {Parameters<typeof cloudflare>[0]} options
 * @returns {import('astro').AstroIntegration}
 */
function cloudflareNonDev(options) {
  const integration = cloudflare(options);
  let isDev = false;
  /** @type {Record<string, (...args: any[]) => any>} */
  const hooks = {};
  for (const [hookName, hookFn] of Object.entries(integration.hooks)) {
    if (typeof hookFn !== 'function') continue;
    hooks[hookName] = (arg) => {
      if (hookName === 'astro:config:setup') {
        isDev = arg.command === 'dev';
      }
      if (isDev) return;
      return /** @type {(arg: any) => any} */ (hookFn)(arg);
    };
  }
  return {
    name: integration.name,
    hooks,
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://blog.btminh-dev.workers.dev',
  // The site is fully static: no sessions, and images are optimized at build time.
  // This keeps the adapter from adding SESSION (KV) and IMAGES bindings, which
  // Worker Previews cannot deploy without a KV namespace id.
  session: false,
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Sans',
      cssVariable: '--font-ibm-plex-sans',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin', 'vietnamese'],
    },
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-ibm-plex-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin', 'vietnamese'],
    },
  ],
  integrations: [react(), markdoc(), keystaticDevOnly()],
  adapter: cloudflareNonDev({ imageService: 'compile' }),
});
