// @ts-check
import { defineConfig } from 'astro/config';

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

// https://astro.build/config
export default defineConfig({
  site: 'https://blog.btminh-dev.workers.dev',
  integrations: [react(), markdoc(), keystaticDevOnly()],
  adapter: cloudflare(),
});
